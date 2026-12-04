import { createContext, useContext, useState, type ReactNode } from 'react';
import type { PortaRede } from './PortaRede';

const Contexto = createContext<PortaRede | null>(null);

/** Leva a porta da Rede Artemis às telas logadas. */
export function RedeProvider({ porta, children }: { porta: PortaRede; children: ReactNode }) {
  const [valor] = useState(porta);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function usePortaRede(): PortaRede {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o RedeProvider em volta do app');
  return contexto;
}
