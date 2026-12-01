import type { Envio } from './chat';
import { observavel } from './observavel';

interface Guardados {
  conta?: string;
  textos: Readonly<Record<string, string>>;
  /** Conversas em que ela pediu para desligar o currículo e o backend ainda não confirmou. */
  semCurriculo: Readonly<Record<string, boolean>>;
}

const NADA: Guardados = { textos: {}, semCurriculo: {} };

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
  /** O guardado desta conta; o de outra se perde na próxima escrita. */
  const daConta = (conta: string): Guardados => (guardados.ler().conta === conta ? guardados.ler() : { ...NADA, conta });
  const escrever = (conta: string, chave: string, texto: string): void => {
    const atual = daConta(conta);
    guardados.mudar({ ...atual, textos: { ...atual.textos, [chave]: texto } });
  };
  const semCurriculo = (conta: string, chave: string): boolean => daConta(conta).semCurriculo[chave] === true;
  const pedirSemCurriculo = (conta: string, chave: string, pediu: boolean): void => {
    if (semCurriculo(conta, chave) === pediu) return;
    const atual = daConta(conta);
    guardados.mudar({ ...atual, semCurriculo: { ...atual.semCurriculo, [chave]: pediu } });
  };
  return {
    assinar: guardados.assinar,
    ler,
    escrever,
    semCurriculo,
    pedirSemCurriculo,
    esquecerSemCurriculo(conta: string): void {
      guardados.mudar({ ...daConta(conta), semCurriculo: {} });
    },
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
      if (semCurriculo(conta, de)) {
        pedirSemCurriculo(conta, para, true);
        pedirSemCurriculo(conta, de, false);
      }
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
