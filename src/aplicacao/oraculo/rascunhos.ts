import type { Envio } from './chat';
import { observavel } from './observavel';

interface Guardados {
  conta?: string;
  textos: Readonly<Record<string, string>>;
}

const NADA: Guardados = { textos: {} };

/**
 * O que ela digitou e ainda não foi, por conversa, e o que saiu sem desfecho. Só na memória e só de uma
 * conta: sobrevive à sessão vencida, para voltar se a mesma conta entrar de novo.
 */
export function criarRascunhos() {
  const guardados = observavel(NADA);
  /** Perguntas que saíram e de que não se sabe o desfecho, por conversa. */
  const envios = new Map<string, Envio>();
  let dosEnvios: string | undefined;
  const ler = (conta: string, chave: string): string => {
    const atual = guardados.ler();
    return atual.conta === conta ? (atual.textos[chave] ?? '') : '';
  };
  /** O que ela digita passa a ser o da conta dela; o de outra se perde. */
  const escrever = (conta: string, chave: string, texto: string): void => {
    const atual = guardados.ler();
    const textos = atual.conta === conta ? atual.textos : {};
    guardados.mudar({ conta, textos: { ...textos, [chave]: texto } });
  };
  return {
    assinar: guardados.assinar,
    ler,
    escrever,
    envio: (conta: string, chave: string): Envio | undefined => (dosEnvios === conta ? envios.get(chave) : undefined),
    anotarEnvio(conta: string, chave: string, envio: Envio): void {
      if (dosEnvios !== conta) envios.clear();
      dosEnvios = conta;
      envios.set(chave, envio);
    },
    esquecerEnvio(conta: string, chave: string): void {
      if (dosEnvios === conta) envios.delete(chave);
    },
    /** Só mexe no que ainda é dessa conta: uma resposta atrasada não apaga o texto de outra. */
    limpar(conta: string, chave: string): void {
      if (ler(conta, chave)) escrever(conta, chave, '');
    },
    mover(conta: string, de: string, para: string): void {
      const texto = ler(conta, de);
      if (!texto || ler(conta, para)) return;
      escrever(conta, para, texto);
      escrever(conta, de, '');
    },
    descartar(menosDaConta?: string): void {
      if (dosEnvios !== menosDaConta) envios.clear();
      const { conta } = guardados.ler();
      if (conta && conta !== menosDaConta) guardados.mudar(NADA);
    },
  };
}

export type Rascunhos = ReturnType<typeof criarRascunhos>;
