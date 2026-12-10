import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { vi } from 'vitest';
import type { PortaDoTema } from '../aplicacao/tema/PortaDoTema';
import { TemaProvider } from '../aplicacao/tema/TemaProvider';
import type { Preferencia } from '../dominio/tema';

/** Porta do tema em memória: começa na preferência dada, com o sistema claro. */
export function portaDoTemaFalsa(inicial: Preferencia = 'automatico') {
  return {
    ler: () => inicial,
    gravar: vi.fn<(preferencia: Preferencia) => void>(),
    sistemaEscuro: () => false,
    observarSistema: () => () => {},
    observarOutraAba: () => () => {},
    aplicar: vi.fn(),
  } satisfies PortaDoTema;
}

/** `render` com o TemaProvider em volta; `tema` escolhe a preferência inicial (Automático, com o sistema claro). */
export function renderComTema(
  ui: ReactElement,
  { tema = 'automatico', porta = portaDoTemaFalsa(tema), ...opcoes }: RenderOptions & { tema?: Preferencia; porta?: PortaDoTema } = {},
) {
  const Envolver = ({ children }: { children: ReactNode }) => {
    const Externo = opcoes.wrapper;
    const dentro = <TemaProvider porta={porta}>{children}</TemaProvider>;
    return Externo ? <Externo>{dentro}</Externo> : dentro;
  };
  return { ...render(ui, { ...opcoes, wrapper: Envolver }), porta };
}
