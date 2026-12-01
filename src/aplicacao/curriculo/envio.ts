import { arquivoGrandeDemais, type CurriculoConferido, type Leitura } from '../../dominio/curriculo';
import { ErroApi } from '../erros';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { observavel } from '../oraculo/observavel';
import type { PortaCurriculo } from './PortaCurriculo';

/** Em que ponto está o envio. O arquivo e o texto só existem aqui, na memória. */
export type Passo =
  | { tipo: 'escolher'; erro?: 'grande' | 'recusado' }
  | { tipo: 'lendo'; arquivo: File }
  | { tipo: 'falhaAoLer'; arquivo: File; erro: unknown }
  | { tipo: 'conferir'; leitura: Leitura; guardando: boolean; falha?: unknown }
  /** Já está guardado; falta ligar à conversa. */
  | { tipo: 'ligar'; ligando: boolean; erro?: unknown }
  | { tipo: 'guardado' };

interface Dependencias {
  porta: PortaCurriculo;
  /** Falha se o cookie já é de outra conta. */
  conferir: () => Promise<void>;
  /** Avisa a sessão de que uma mudança no currículo saiu; a devolvida, de que acabou. */
  aoGravar: () => () => void;
}

/** Liga o currículo à conversa da tela; sem ela (Minha conta), não há o que ligar. */
type Vincular = () => Promise<void>;

/** Escolher, ler, conferir, guardar e ligar. `fechar` descarta tudo, e o que chegar depois é ignorado. */
export function criarEnvio({ porta, conferir, aoGravar }: Dependencias) {
  const passo = observavel<Passo | undefined>(undefined);
  let vez = 0;
  let controle: AbortController | undefined;

  /** Começa uma ação nova; a devolvida diz se ela ainda vale. */
  function comecar(): () => boolean {
    controle?.abort();
    const minha = ++vez;
    return () => minha === vez;
  }

  function fechar(): void {
    comecar();
    passo.mudar(undefined);
  }

  async function ler(arquivo: File): Promise<void> {
    const vale = comecar();
    controle = new AbortController();
    const { signal } = controle;
    passo.mudar({ tipo: 'lendo', arquivo });
    try {
      await conferir();
      if (!vale()) return;
      const leitura = await porta.ler(arquivo, signal);
      // O texto não é mostrado se o cookie passou a ser de outra conta.
      await conferir();
      if (vale()) passo.mudar({ tipo: 'conferir', leitura, guardando: false });
    } catch (erro) {
      if (!vale()) return;
      if (deOutraSessao(erro)) return fechar();
      const status = erro instanceof ErroApi ? erro.status : 0;
      if (status === 413) passo.mudar({ tipo: 'escolher', erro: 'grande' });
      else if (status === 415 || status === 422) passo.mudar({ tipo: 'escolher', erro: 'recusado' });
      else passo.mudar({ tipo: 'falhaAoLer', arquivo, erro });
    }
  }

  async function ligar(vincular: Vincular, vale = comecar()): Promise<void> {
    passo.mudar({ tipo: 'ligar', ligando: true });
    const fim = aoGravar();
    try {
      await vincular();
      if (vale()) passo.mudar({ tipo: 'guardado' });
    } catch (erro) {
      if (!vale()) return;
      if (deOutraSessao(erro)) return fechar();
      passo.mudar({ tipo: 'ligar', ligando: false, erro });
    } finally {
      fim();
    }
  }

  async function guardar(conferido: CurriculoConferido, vincular?: Vincular): Promise<void> {
    const atual = passo.ler();
    if (atual?.tipo !== 'conferir' || atual.guardando) return;
    const vale = comecar();
    const { leitura } = atual;
    passo.mudar({ tipo: 'conferir', leitura, guardando: true });
    let fim: (() => void) | undefined;
    try {
      await conferir();
      if (!vale()) return;
      fim = aoGravar();
      await porta.salvar(conferido);
      if (!vale()) return;
      if (vincular) await ligar(vincular, vale);
      else {
        // O cookie pode ter mudado durante a gravação.
        await conferir();
        if (vale()) passo.mudar({ tipo: 'guardado' });
      }
    } catch (erro) {
      if (!vale()) return;
      if (deOutraSessao(erro)) return fechar();
      passo.mudar({ tipo: 'conferir', leitura, guardando: false, falha: erro });
    } finally {
      fim?.();
    }
  }

  return {
    assinar: passo.assinar,
    ler: passo.ler,
    abrir(): void {
      comecar();
      passo.mudar({ tipo: 'escolher' });
    },
    async escolher(arquivo: File): Promise<void> {
      if (arquivoGrandeDemais(arquivo.size)) return passo.mudar({ tipo: 'escolher', erro: 'grande' });
      await ler(arquivo);
    },
    tentarLer(): void {
      const atual = passo.ler();
      if (atual?.tipo === 'falhaAoLer') void ler(atual.arquivo);
    },
    guardar,
    ligar: (vincular: Vincular) => ligar(vincular),
    fechar,
  };
}

export type Envio = ReturnType<typeof criarEnvio>;
