import { createContext, useContext, useState, type ReactNode } from 'react';
import type { PortaPerfil } from './PortaPerfil';

const Contexto = createContext<PortaPerfil | null>(null);

/** Leva a porta do perfil às telas logadas. */
export function PerfilProvider({ porta, children }: { porta: PortaPerfil; children: ReactNode }) {
  const [valor] = useState(porta);
  return <Contexto value={valor}>{children}</Contexto>;
}

export function usePortaPerfil(): PortaPerfil {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Falta o PerfilProvider em volta do app');
  return contexto;
}
