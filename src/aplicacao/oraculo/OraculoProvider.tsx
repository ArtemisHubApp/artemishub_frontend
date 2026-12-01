import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PortaCurriculo } from '../curriculo/PortaCurriculo';
import { useSessao } from '../sessao/Sessao';
import type { PortaConversas } from './PortaConversas';
import { criarRascunhos, type Rascunhos } from './rascunhos';

const Contexto = createContext<{ porta: PortaConversas; curriculo: PortaCurriculo; rascunhos: Rascunhos } | null>(null);

interface PropsDoProvider {
  porta: PortaConversas;
  curriculo: PortaCurriculo;
  children: ReactNode;
}

/** Fica acima das telas logadas: o texto digitado sobrevive à sessão vencida. */
export function OraculoProvider({ porta, curriculo, children }: PropsDoProvider) {
  const { usuaria, saiu } = useSessao();
  const [valor] = useState(() => ({ porta, curriculo, rascunhos: criarRascunhos() }));

  // Quem saiu de propósito não deixa texto; o de uma conta não passa para a outra.
  useEffect(() => {
    if (saiu) valor.rascunhos.descartar();
    else if (usuaria) valor.rascunhos.descartar(usuaria.id);
  }, [valor, usuaria, saiu]);

  return <Contexto value={valor}>{children}</Contexto>;
}

export function useOraculo() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o OraculoProvider em volta do app');
  return contexto;
}
