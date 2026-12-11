import { createContext, useContext, useState, type ReactNode } from 'react';
import type { PortaOportunidades } from './PortaOportunidades';

const Contexto = createContext<PortaOportunidades | null>(null);

/** Leva a porta das oportunidades (Vagas e Academia) às telas logadas. */
export function OportunidadesProvider({ porta, children }: { porta: PortaOportunidades; children: ReactNode }) {
  const [valor] = useState(porta);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function usePortaOportunidades(): PortaOportunidades {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o OportunidadesProvider em volta do app');
  return contexto;
}
