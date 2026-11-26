import { createContext, useContext, type ReactNode } from 'react';
import type { PortaSessao } from './PortaSessao';
import { useEstadoDaSessao } from './useEstadoDaSessao';

const ContextoDaSessao = createContext<ReturnType<typeof useEstadoDaSessao> | null>(null);
const ContextoDaPorta = createContext<PortaSessao | null>(null);

export function SessaoProvider({ porta, children }: { porta: PortaSessao; children: ReactNode }) {
  const sessao = useEstadoDaSessao(porta);
  return (
    <ContextoDaPorta value={porta}>
      <ContextoDaSessao value={sessao}>{children}</ContextoDaSessao>
    </ContextoDaPorta>
  );
}

function exigir<T>(valor: T | null): T {
  if (!valor) throw new Error('Falta o SessaoProvider em volta do app');
  return valor;
}

export function useSessao() {
  return exigir(useContext(ContextoDaSessao));
}

export function usePortaSessao(): PortaSessao {
  return exigir(useContext(ContextoDaPorta));
}
