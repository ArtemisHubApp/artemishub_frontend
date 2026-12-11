import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { resolverTema, type Preferencia, type Tema } from '../../dominio/tema';
import type { PortaDoTema } from './PortaDoTema';

interface EstadoDoTema {
  preferencia: Preferencia;
  tema: Tema;
  escolher(preferencia: Preferencia): void;
}

const ContextoDoTema = createContext<EstadoDoTema | null>(null);

/** A preferência de tema (Automático, Claro ou Escuro) e o tema que ela dá agora. */
export function TemaProvider({ porta, children }: { porta: PortaDoTema; children: ReactNode }) {
  const [preferencia, setPreferencia] = useState(() => porta.ler());
  const [sistemaEscuro, setSistemaEscuro] = useState(() => porta.sistemaEscuro());
  const tema = resolverTema(preferencia, sistemaEscuro);

  useEffect(() => porta.observarSistema(setSistemaEscuro), [porta]);
  useEffect(() => porta.observarOutraAba(setPreferencia), [porta]);
  // Antes da pintura, para a troca não piscar.
  useLayoutEffect(() => porta.aplicar(tema), [porta, tema]);

  function escolher(nova: Preferencia) {
    porta.gravar(nova);
    setPreferencia(nova);
  }

  return <ContextoDoTema value={{ preferencia, tema, escolher }}>{children}</ContextoDoTema>;
}

export function useTema(): EstadoDoTema {
  const estado = useContext(ContextoDoTema);
  if (!estado) throw new Error('useTema fora do TemaProvider');
  return estado;
}
