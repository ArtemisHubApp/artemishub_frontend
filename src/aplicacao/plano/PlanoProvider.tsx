import { createContext, useContext, useState, type ReactNode } from 'react';
import type { PortaPlano } from './PortaPlano';

const Contexto = createContext<PortaPlano | null>(null);

/** Leva a porta do plano às telas logadas. */
export function PlanoProvider({ porta, children }: { porta: PortaPlano; children: ReactNode }) {
  const [valor] = useState(porta);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function usePortaPlano(): PortaPlano {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o PlanoProvider em volta do app');
  return contexto;
}
