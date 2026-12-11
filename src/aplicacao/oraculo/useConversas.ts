import { useEffect, useSyncExternalStore } from 'react';
import { useConversasDaConta } from './ConversasDaConta';

/** "Suas conversas": relê ao aparecer. */
export function useConversas() {
  const { lista, abertas } = useConversasDaConta();
  const estado = useSyncExternalStore(lista.assinar, lista.ler);
  useEffect(() => {
    void lista.atualizar();
  }, [lista]);
  return { ...estado, atualizar: lista.atualizar, carregarMais: lista.carregarMais, apagar: abertas.apagar };
}
