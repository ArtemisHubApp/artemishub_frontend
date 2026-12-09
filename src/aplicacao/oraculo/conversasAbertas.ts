import type { PortaCurriculo } from '../curriculo/PortaCurriculo';
import { juntarSemRepetir, perguntaGravada, podeEnviar, type Mensagem } from '../../dominio/conversa';
import { ConversaRespondendo, ErroApi } from '../erros';
import { chatDe, NOVA, type Chat, type Chats, type Envio } from './chat';
import { deOutraSessao, naContaDaTela } from './naContaDaTela';
import { observavel } from './observavel';
import type { ConversaLida, PortaConversas } from './PortaConversas';
import type { Rascunhos } from './rascunhos';

interface Dependencias {
  porta: PortaConversas;
  curriculo: PortaCurriculo;
  /** Avisa a sessão de que uma mudança no currículo saiu; a devolvida, de que acabou. */
  aoGravarCurriculo: () => () => void;
  /** A conta da tela; nada é enviado nem mostrado com o cookie de outra. */
  conta: string;
  conferir: () => Promise<void>;
  rascunhos: Rascunhos;
  aoMudarALista: () => void;
  /** Uma conversa (ou todas, sem id) foi apagada: a lista a tira sem esperar nova leitura. */
  aoApagar: (id?: string) => void;
  /** Avisa a sessão de que uma pergunta saiu; a devolvida, de que o envio acabou. */
  aoPerguntar: () => () => void;
}

const naoExiste = (erro: unknown) => erro instanceof ErroApi && (erro.status === 404 || erro.status === 422);

/** As conversas abertas nesta sessão: o que cada uma mostra, o que está em espera e o que falhou. */
export function criarConversasAbertas(dependencias: Dependencias) {
  const { porta, curriculo, aoGravarCurriculo, conta, conferir, rascunhos, aoMudarALista, aoApagar, aoPerguntar } = dependencias;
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

  /** A resposta que ela esperava (ou a que ocupava a conversa) chegou: o aviso do conflito acabou. */
  function jaRespondida(aviso: Chat['aviso'], mensagens: Mensagem[]): boolean {
    if (aviso?.tipo !== 'ocupada' && aviso?.tipo !== 'expirada') return false;
    const ultima = mensagens.at(-1);
    return ultima?.autora === 'artemis' && !aviso.conhecidas.has(ultima.id);
  }

  /** Põe o histórico lido na tela e, se havia um envio em dúvida, resolve-a. */
  function aplicar(id: string, { mensagens, usaCurriculo }: ConversaLida, falhou?: { envio: Envio; erro: unknown }): void {
    const anterior = de(id).aviso;
    // Em dúvida: o que acabou de falhar, o que não deu para reler ou o que saiu antes de a sessão vencer.
    const emDuvida = anterior?.tipo === 'semConfirmar' ? anterior.envio : rascunhos.envio(conta, id);
    const duvida = falhou?.envio ?? emDuvida;
    let aviso = jaRespondida(anterior, mensagens) ? undefined : anterior;
    if (duvida) {
      const gravada = perguntaGravada(mensagens, duvida.texto, duvida.conhecidas);
      // Só o que foi enviado: se ela já reescreveu o texto, ele fica.
      if (gravada && rascunhos.ler(conta, id).trim() === duvida.texto) rascunhos.limpar(conta, id);
      aviso = gravada ? undefined : { tipo: 'naoEnviada', erro: falhou?.erro };
      rascunhos.esquecerEnvio(conta, id);
    }
    if (!usaCurriculo) rascunhos.pedirSemCurriculo(conta, id, false);
    mudar(id, { mensagens, usaCurriculo, curriculoIncerto: false, carga: 'pronta', falha: undefined, aviso });
  }

  async function carregar(id: string): Promise<void> {
    // Com uma pergunta em espera, a resposta dela é que atualiza a conversa.
    if (emEspera.has(id)) return;
    const versao = novaVersao(id);
    if (de(id).carga !== 'pronta') mudar(id, { carga: 'carregando', falha: undefined });
    try {
      const lida = await ler(id);
      if (versao === versoes.get(id)) aplicar(id, lida);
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

  /** O que foi lido antes desta mudança não pode desfazê-la na tela. */
  function definirCurriculo(chave: string, parte: Pick<Chat, 'usaCurriculo' | 'curriculoIncerto' | 'desligouAqui'>): void {
    if (de(chave).carga === 'pronta') novaVersao(chave);
    mudar(chave, { curriculoIncerto: false, ...parte });
  }

  /** PATCH true. Sem desfecho sabido, a conversa fica como possivelmente ligada. */
  async function confirmarLigacao(id: string): Promise<void> {
    if (!de(id).usaCurriculo) definirCurriculo(id, { curriculoIncerto: true, desligouAqui: false });
    try {
      await porta.usarCurriculo(id, true);
    } catch (erro) {
      // 404 e 409 dizem que não ligou. Nos outros, o pedido de desligar de antes já não vale como certeza.
      if (erro instanceof ErroApi && (erro.status === 404 || erro.status === 409)) definirCurriculo(id, {});
      else rascunhos.pedirSemCurriculo(conta, id, false);
      throw erro;
    }
    rascunhos.pedirSemCurriculo(conta, id, false);
    definirCurriculo(id, { usaCurriculo: true, desligouAqui: false });
  }

  /**
   * A tela não afirma que o currículo vai junto, mas outra aba ou aparelho pode ter ligado. Só relê a
   * conversa se há currículo guardado (ou dúvida); sem conseguir saber, falha e a pergunta fica.
   */
  async function ligadoSemAviso(id: string): Promise<boolean> {
    if (!de(id).curriculoIncerto && (await curriculo.obter()) === null) return false;
    const { usaCurriculo } = await ler(id);
    definirCurriculo(id, { usaCurriculo, desligouAqui: !usaCurriculo && de(id).desligouAqui });
    return usaCurriculo;
  }

  /** PATCH false. Sem confirmação o pedido dela continua anotado, e nenhuma pergunta sai antes dele. */
  async function confirmarDesligamento(id: string): Promise<void> {
    mudar(id, { desligando: true });
    const fim = aoGravarCurriculo();
    try {
      await conferir();
      await porta.usarCurriculo(id, false);
      rascunhos.pedirSemCurriculo(conta, id, false);
      definirCurriculo(id, { usaCurriculo: false, desligouAqui: true });
      await conferir();
    } finally {
      fim();
      mudar(id, { desligando: false });
    }
  }

  /** Na conversa nova só anota: o PATCH vai depois de criá-la, antes da primeira pergunta. */
  function desligarCurriculo(chave: string): void {
    rascunhos.pedirSemCurriculo(conta, chave, true);
    if (de(chave).aviso?.tipo === 'comCurriculo') mudar(chave, { aviso: undefined });
    if (chave === NOVA || de(chave).desligando) return;
    // A falha fica à vista pelo pedido anotado; de outra sessão, quem avisa é ela.
    confirmarDesligamento(chave).catch(() => {});
  }

  let consultas = 0;
  /** Na conversa nova: há currículo guardado, que iria junto com a primeira pergunta? */
  async function consultarCurriculo(): Promise<void> {
    const minha = ++consultas;
    try {
      const ha = (await curriculo.obter()) !== null;
      if (ha) await conferir();
      if (minha === consultas) mudar(NOVA, { usaCurriculo: ha });
    } catch {
      // Sem resposta, não há o que afirmar: se a conversa nascer ligada, o envio segura a pergunta.
    }
  }

  /** Uma pergunta em espera voltaria a gravar a conversa, ou a deixaria sem lugar para a resposta. */
  function exigirSemEspera(ids: string[]): void {
    if (ids.some((id) => emEspera.has(id))) throw new ConversaRespondendo();
  }

  /** Ela some do backend: a tela passa a dizer que não existe e o texto digitado nela também some. */
  function esquecer(id: string): void {
    novaVersao(id);
    rascunhos.limpar(conta, id);
    rascunhos.esquecerEnvio(conta, id);
    rascunhos.pedirSemCurriculo(conta, id, false);
    mudar(id, { carga: 'inexistente', mensagens: [], aviso: undefined, pendente: undefined });
  }

  /** Sem desfecho sabido, nada é esquecido: a conversa continua na tela. */
  async function apagar(id: string): Promise<void> {
    exigirSemEspera([id]);
    await conferir();
    await porta.apagar(id);
    esquecer(id);
    aoApagar(id);
    await conferir();
  }

  async function apagarTodas(): Promise<void> {
    const guardadas = Object.keys(chats.ler()).filter((chave) => chave !== NOVA);
    exigirSemEspera(guardadas);
    await conferir();
    await porta.apagarTodas();
    guardadas.forEach(esquecer);
    aoApagar();
    await conferir();
  }

  /** Apagado o currículo, o backend desliga todas as conversas. */
  function curriculoApagado(): void {
    consultas += 1;
    rascunhos.esquecerSemCurriculo(conta);
    for (const chave of Object.keys(chats.ler())) {
      definirCurriculo(chave, { usaCurriculo: false, desligouAqui: false });
      if (de(chave).aviso?.tipo === 'comCurriculo') mudar(chave, { aviso: undefined });
    }
  }

  /** A conversa nova passou a existir: o que ela mostrava e o texto digitado vão junto. */
  function nascer({ id, usaCurriculo }: { id: string; usaCurriculo: boolean }): void {
    const emCriacao = { ...de(NOVA), usaCurriculo };
    const outros = Object.fromEntries(Object.entries(chats.ler()).filter(([outra]) => outra !== NOVA));
    chats.mudar({ ...outros, [id]: emCriacao });
    rascunhos.mover(conta, NOVA, id);
  }

  /** Liga o currículo guardado à conversa da tela; a nova é criada antes. */
  async function ligarCurriculo(chave: string, aoCriar: (id: string) => void): Promise<void> {
    let id = chave;
    if (chave === NOVA) {
      // Uma pergunta está criando a conversa: criar outra deixaria o currículo na errada.
      if (emEspera.has(NOVA)) throw new Error('Há uma conversa sendo criada');
      emEspera.add(NOVA);
      try {
        await conferir();
        const criada = await porta.criar();
        id = criada.id;
        nascer(criada);
        aoCriar(id);
        aoMudarALista();
        rascunhos.pedirSemCurriculo(conta, id, false);
        // Já nasce ligada quando há currículo guardado.
        if (criada.usaCurriculo) return await conferir();
      } finally {
        emEspera.delete(NOVA);
      }
    }
    await conferir();
    await confirmarLigacao(id);
  }

  /** Depois de uma falha ao perguntar, relê a conversa antes de oferecer nova tentativa. */
  async function explicarFalha(id: string, erro: unknown, envio: Envio): Promise<void> {
    const status = erro instanceof ErroApi ? erro.status : 0;
    // Com estes, o desfecho é sabido; nos outros, só a releitura diz.
    if ([403, 404, 409, 422].includes(status)) rascunhos.esquecerEnvio(conta, id);
    if (status === 404) {
      await conferir();
      return perder(id);
    }
    if (status === 403 || status === 422) return mudar(id, { aviso: { tipo: 'naoEnviada', erro } });
    const conflito = status === 409;
    if (conflito) {
      const tipo = (erro as ErroApi).codigo === 'expirada' ? 'expirada' : 'ocupada';
      mudar(id, { aviso: { tipo, conhecidas: envio.conhecidas } });
    }
    try {
      aplicar(id, await ler(id), conflito ? undefined : { envio, erro });
    } catch (erroAoReler) {
      if (deOutraSessao(erroAoReler)) return;
      if (naoExiste(erroAoReler)) return perder(id);
      if (!conflito) mudar(id, { aviso: { tipo: 'semConfirmar', envio } });
    }
  }

  /** `repetida`: uma pergunta já feita, enviada de novo sem mexer no que está no campo. */
  async function enviar(chave: string, aoCriar: (id: string) => void, repetida?: string): Promise<void> {
    const digitado = repetida ?? rascunhos.ler(conta, chave);
    const antes = de(chave);
    const bloqueada = antes.carga !== 'pronta' || antes.aviso?.tipo === 'semConfirmar';
    if (emEspera.has(chave) || bloqueada || !podeEnviar(digitado)) return;
    const envio: Envio = { texto: digitado.trim(), conhecidas: new Set(antes.mensagens.map((m) => m.id)) };
    let id = chave === NOVA ? undefined : chave;
    /** O que a tela dizia quando ela enviou. */
    const avisada = antes.usaCurriculo === true;
    let perguntada = false;
    let semDesfecho: (() => void) | undefined;
    emEspera.add(chave);
    novaVersao(chave);
    mudar(chave, { pendente: envio.texto, aviso: undefined });
    try {
      // Antes de conferir a conta, para a conferência continuar sendo o último passo antes de perguntar.
      if (id && !antes.usaCurriculo && !rascunhos.semCurriculo(conta, id) && (await ligadoSemAviso(id))) {
        return mudar(id, { aviso: { tipo: 'comCurriculo' } });
      }
      await conferir();
      if (!id) {
        const criada = await porta.criar();
        id = criada.id;
        emEspera.delete(NOVA);
        emEspera.add(id);
        nascer(criada);
        aoCriar(id);
        // O cookie pode ter mudado durante a criação: a conversa seria de outra conta.
        await conferir();
        // O currículo não vai sem ela saber que ia.
        if (criada.usaCurriculo && !avisada && !rascunhos.semCurriculo(conta, id)) {
          return mudar(id, { aviso: { tipo: 'comCurriculo' } });
        }
      }
      // Ela desligou: a pergunta só sai depois de o backend confirmar.
      if (rascunhos.semCurriculo(conta, id)) await confirmarDesligamento(id);
      perguntada = true;
      rascunhos.anotarEnvio(conta, id, envio);
      semDesfecho = aoPerguntar();
      const novas = await porta.perguntar(id, envio.texto);
      rascunhos.esquecerEnvio(conta, id);
      if (repetida === undefined) rascunhos.limpar(conta, id);
      // A resposta pode chegar com o cookie já de outra conta: aí ela não é mostrada.
      await conferir().catch((erro: unknown) => {
        if (deOutraSessao(erro)) throw erro;
      });
      mudar(id, { mensagens: juntarSemRepetir(de(id).mensagens, novas) });
    } catch (erro) {
      if (deOutraSessao(erro)) return;
      const naoEnviada = (motivo: unknown) => mudar(id ?? NOVA, { aviso: { tipo: 'naoEnviada', erro: motivo } });
      if (!id || !perguntada) return naoEnviada(erro);
      await explicarFalha(id, erro, envio).catch((outro: unknown) => {
        if (!deOutraSessao(outro)) naoEnviada(outro);
      });
    } finally {
      semDesfecho?.();
      const onde = id ?? NOVA;
      emEspera.delete(onde);
      mudar(onde, { pendente: undefined });
      aoMudarALista();
    }
  }

  return {
    assinar: chats.assinar,
    ler: chats.ler,
    carregar,
    enviar,
    ligarCurriculo,
    desligarCurriculo,
    consultarCurriculo,
    curriculoApagado,
    apagar,
    apagarTodas,
  };
}
