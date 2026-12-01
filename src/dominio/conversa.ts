export interface Conversa {
  id: string;
  /** null até a primeira pergunta. */
  titulo: string | null;
}

export interface Mensagem {
  id: string;
  autora: 'usuaria' | 'artemis';
  texto: string;
  /** Numa resposta, a pergunta que ela responde. */
  perguntaId: string | null;
}

/** O mesmo limite do backend, que é quem decide; aqui só para avisar antes de enviar. */
export const PERGUNTA_MAXIMA = 1000;

/** Conta caracteres como o backend: um emoji é um, não os dois que o `length` conta. */
export const tamanhoDaPergunta = (texto: string) => [...texto].length;

export const podeEnviar = (texto: string) => texto.trim() !== '' && tamanhoDaPergunta(texto) <= PERGUNTA_MAXIMA;

export function ficouSemResposta(mensagens: readonly Mensagem[], pergunta: Mensagem): boolean {
  return pergunta.autora === 'usuaria' && !mensagens.some((mensagem) => mensagem.perguntaId === pergunta.id);
}

/** Depois de um envio sem confirmação: o histórico tem uma pergunta nova com esse texto? */
export function perguntaGravada(mensagens: readonly Mensagem[], texto: string, conhecidas: ReadonlySet<string>): boolean {
  return mensagens.some((m) => m.autora === 'usuaria' && m.texto.trim() === texto && !conhecidas.has(m.id));
}

export function juntarSemRepetir<T extends { id: string }>(primeiros: readonly T[], depois: readonly T[]): T[] {
  const ids = new Set(primeiros.map((item) => item.id));
  return [...primeiros, ...depois.filter((item) => !ids.has(item.id))];
}
