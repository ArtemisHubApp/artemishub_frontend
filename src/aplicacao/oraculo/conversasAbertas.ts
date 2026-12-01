import { juntarSemRepetir, perguntaGravada, podeEnviar, type Mensagem } from '../../dominio/conversa';
import { ErroApi } from '../erros';
import { chatDe, NOVA, type Chat, type Chats, type Envio } from './chat';
import { deOutraSessao, naContaDaTela } from './naContaDaTela';
import { observavel } from './observavel';
import type { PortaConversas } from './PortaConversas';
import type { Rascunhos } from './rascunhos';

interface Dependencias {
  porta: PortaConversas;
  /** A conta da tela; nada é enviado nem mostrado com o cookie de outra. */
  conta: string;
  conferir: () => Promise<void>;
  rascunhos: Rascunhos;
  aoMudarALista: () => void;
}

const naoExiste = (erro: unknown) => erro instanceof ErroApi && (erro.status === 404 || erro.status === 422);

/** As conversas abertas nesta sessão: o que cada uma mostra, o que está em espera e o que falhou. */
export function criarConversasAbertas({ porta, conta, conferir, rascunhos, aoMudarALista }: Dependencias) {
  const chats = observavel<Chats>({});
  const emEspera = new Set<string>();
  const versoes = new Map<string, number>();

  const de = (chave: string) => chatDe(chats.ler(), chave);
  const mudar = (chave: string, parte: Partial<Chat>) => chats.mudar({ ...chats.ler(), [chave]: { ...de(chave), ...parte } });
  const novaVersao = (chave: string) => {
    const versao = (versoes.get(chave) ?? 0) + 1;
    versoes.set(chave, versao);
    return versao;
  };
  const ler = (id: string) => naContaDaTela(conferir, () => porta.obter(id));

  /** Põe o histórico lido na tela e, se havia um envio em dúvida, resolve-a. */
  function aplicar(id: string, mensagens: Mensagem[], falhou?: { envio: Envio; erro: unknown }): void {
    const anterior = de(id).aviso;
    const duvida = falhou?.envio ?? (anterior?.tipo === 'semConfirmar' ? anterior.envio : undefined);
    let aviso = anterior;
    if (duvida) {
      const gravada = perguntaGravada(mensagens, duvida.texto, duvida.conhecidas);
      // Só o que foi enviado: se ela já reescreveu o texto, ele fica.
      if (gravada && rascunhos.ler(conta, id).trim() === duvida.texto) rascunhos.limpar(conta, id);
      aviso = gravada ? undefined : { tipo: 'naoEnviada', erro: falhou?.erro };
    }
    mudar(id, { mensagens, carga: 'pronta', falha: undefined, aviso });
  }

  async function carregar(id: string): Promise<void> {
    // Com uma pergunta em espera, a resposta dela é que atualiza a conversa.
    if (emEspera.has(id)) return;
    const versao = novaVersao(id);
    if (de(id).carga !== 'pronta') mudar(id, { carga: 'carregando', falha: undefined });
    try {
      const mensagens = await ler(id);
      if (versao === versoes.get(id)) aplicar(id, mensagens);
    } catch (erro) {
      if (versao !== versoes.get(id) || deOutraSessao(erro)) return;
      if (naoExiste(erro)) mudar(id, { carga: 'inexistente' });
      // Verificando um envio, o aviso e o botão dele continuam na tela.
      else if (de(id).aviso?.tipo !== 'semConfirmar') mudar(id, { carga: 'falha', falha: erro });
    }
  }

  /** A conversa sumiu: o texto passa para uma nova. */
  function perder(id: string): void {
    rascunhos.mover(conta, id, NOVA);
    mudar(id, { carga: 'inexistente' });
  }

  /** Depois de uma falha ao perguntar, relê a conversa antes de oferecer nova tentativa. */
  async function explicarFalha(id: string, erro: unknown, envio: Envio): Promise<void> {
    const status = erro instanceof ErroApi ? erro.status : 0;
    if (status === 404) {
      await conferir();
      return perder(id);
    }
    if (status === 403 || status === 422) return mudar(id, { aviso: { tipo: 'naoEnviada', erro } });
    const conflito = status === 409;
    if (conflito) {
      mudar(id, { aviso: { tipo: (erro as ErroApi).codigo === 'expirada' ? 'expirada' : 'ocupada' } });
    }
    try {
      aplicar(id, await ler(id), conflito ? undefined : { envio, erro });
    } catch (erroAoReler) {
      if (deOutraSessao(erroAoReler)) return;
      if (naoExiste(erroAoReler)) return perder(id);
      if (!conflito) mudar(id, { aviso: { tipo: 'semConfirmar', envio } });
    }
  }

  async function enviar(chave: string, aoCriar: (id: string) => void): Promise<void> {
    const digitado = rascunhos.ler(conta, chave);
    const antes = de(chave);
    const bloqueada = antes.carga !== 'pronta' || antes.aviso?.tipo === 'semConfirmar';
    if (emEspera.has(chave) || bloqueada || !podeEnviar(digitado)) return;
    const envio: Envio = { texto: digitado.trim(), conhecidas: new Set(antes.mensagens.map((m) => m.id)) };
    let id = chave === NOVA ? undefined : chave;
    let perguntada = false;
    emEspera.add(chave);
    novaVersao(chave);
    mudar(chave, { pendente: envio.texto, aviso: undefined });
    try {
      await conferir();
      if (!id) {
        id = (await porta.criar()).id;
        emEspera.delete(NOVA);
        emEspera.add(id);
        const emCriacao = de(NOVA);
        const outros = Object.fromEntries(Object.entries(chats.ler()).filter(([outra]) => outra !== NOVA));
        chats.mudar({ ...outros, [id]: emCriacao });
        rascunhos.mover(conta, NOVA, id);
        aoCriar(id);
        // O cookie pode ter mudado durante a criação: a conversa seria de outra conta.
        await conferir();
      }
      perguntada = true;
      const novas = await porta.perguntar(id, envio.texto);
      rascunhos.limpar(conta, id);
      mudar(id, { mensagens: juntarSemRepetir(de(id).mensagens, novas) });
    } catch (erro) {
      if (deOutraSessao(erro)) return;
      const naoEnviada = (motivo: unknown) => mudar(id ?? NOVA, { aviso: { tipo: 'naoEnviada', erro: motivo } });
      if (!id || !perguntada) return naoEnviada(erro);
      await explicarFalha(id, erro, envio).catch((outro: unknown) => {
        if (!deOutraSessao(outro)) naoEnviada(outro);
      });
    } finally {
      const onde = id ?? NOVA;
      emEspera.delete(onde);
      mudar(onde, { pendente: undefined });
      aoMudarALista();
    }
  }

  return { assinar: chats.assinar, ler: chats.ler, carregar, enviar };
}
