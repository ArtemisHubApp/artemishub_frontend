import { useEffect, useSyncExternalStore } from 'react';
import { chatDe, NOVA } from './chat';
import { useConversasDaConta } from './ConversasDaConta';

/** Uma conversa (ou a nova), com o texto digitado nela. Relê ao abrir. */
export function useConversa(chave: string) {
  const { conta, rascunhos, abertas } = useConversasDaConta();
  const chats = useSyncExternalStore(abertas.assinar, abertas.ler);
  const texto = useSyncExternalStore(rascunhos.assinar, () => rascunhos.ler(conta, chave));

  const semCurriculo = useSyncExternalStore(rascunhos.assinar, () => rascunhos.semCurriculo(conta, chave));

  useEffect(() => {
    if (chave !== NOVA) void abertas.carregar(chave);
    else void abertas.consultarCurriculo();
  }, [abertas, chave]);

  return {
    ...chatDe(chats, chave),
    texto,
    semCurriculo,
    desligarCurriculo: () => abertas.desligarCurriculo(chave),
    escrever: (novo: string) => rascunhos.escrever(conta, chave, novo),
    enviar: (aoCriar: (id: string) => void, repetida?: string) => abertas.enviar(chave, aoCriar, repetida),
    recarregar: () => abertas.carregar(chave),
    ligarCurriculo: (aoCriar: (id: string) => void) => abertas.ligarCurriculo(chave, aoCriar),
  };
}
