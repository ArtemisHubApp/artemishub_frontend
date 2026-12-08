import { juntarSemRepetir, type Conversa } from '../../dominio/conversa';
import { deOutraSessao } from './naContaDaTela';
import { observavel } from './observavel';
import type { PaginaDeConversas } from './PortaConversas';

export interface Lista {
  itens: Conversa[];
  proximo: string | null;
  carga: 'parada' | 'carregando' | 'pronta' | 'falha';
  /** Por que a primeira página não veio. */
  falha?: unknown;
  carregandoMais: boolean;
  falhaAoCarregarMais?: unknown;
}

/** "Suas conversas": a primeira página, as seguintes e a releitura depois de perguntar. */
export function criarListaDeConversas(ler: (cursor?: string) => Promise<PaginaDeConversas>) {
  const lista = observavel<Lista>({ itens: [], proximo: null, carga: 'parada', carregandoMais: false });
  const mudar = (parte: Partial<Lista>) => lista.mudar({ ...lista.ler(), ...parte });
  let versao = 0;

  async function atualizar(): Promise<void> {
    const minha = ++versao;
    if (lista.ler().carga !== 'pronta') mudar({ carga: 'carregando', falha: undefined });
    try {
      const pagina = await ler();
      if (minha !== versao) return;
      const antes = lista.ler();
      // Sem página seguinte, a lida é a lista inteira; senão, as já carregadas continuam abaixo dela.
      const inteira = antes.carga !== 'pronta' || pagina.proximo === null;
      mudar({
        carga: 'pronta',
        itens: inteira ? pagina.itens : juntarSemRepetir(pagina.itens, antes.itens),
        proximo: inteira ? pagina.proximo : antes.proximo,
      });
    } catch (erro) {
      if (minha !== versao || deOutraSessao(erro)) return;
      // Já havendo lista, ela fica.
      if (lista.ler().carga !== 'pronta') mudar({ carga: 'falha', falha: erro });
    }
  }

  return {
    assinar: lista.assinar,
    ler: lista.ler,
    atualizar,
    /** Apagada: sai da lista na hora, e uma leitura que estava no ar não a traz de volta. */
    remover(id?: string): void {
      versao += 1;
      if (id === undefined) mudar({ itens: [], proximo: null });
      else mudar({ itens: lista.ler().itens.filter((conversa) => conversa.id !== id) });
    },
    /** Só relê o que já foi pedido: sem abrir a lista, nada é buscado. */
    atualizarSeAberta(): void {
      if (lista.ler().carga !== 'parada') void atualizar();
    },
    async carregarMais(): Promise<void> {
      const { proximo, carregandoMais } = lista.ler();
      if (!proximo || carregandoMais) return;
      mudar({ carregandoMais: true, falhaAoCarregarMais: undefined });
      try {
        const pagina = await ler(proximo);
        mudar({ itens: juntarSemRepetir(lista.ler().itens, pagina.itens), proximo: pagina.proximo });
      } catch (erro) {
        if (!deOutraSessao(erro)) mudar({ falhaAoCarregarMais: erro });
      } finally {
        mudar({ carregandoMais: false });
      }
    },
  };
}
