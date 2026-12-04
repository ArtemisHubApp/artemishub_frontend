import { createContext, useContext, useState, type ReactNode } from 'react';
import type { PortaMercado } from './PortaMercado';

const Contexto = createContext<PortaMercado | null>(null);

/** Leva a porta da faixa salarial às telas logadas. */
export function MercadoProvider({ porta, children }: { porta: PortaMercado; children: ReactNode }) {
  const [valor] = useState(porta);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function usePortaMercado(): PortaMercado {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o MercadoProvider em volta do app');
  return contexto;
}
