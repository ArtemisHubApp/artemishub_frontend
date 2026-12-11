import { act, render, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { Preferencia } from '../../dominio/tema';
import type { PortaDoTema } from './PortaDoTema';
import { TemaProvider, useTema } from './TemaProvider';

function portaFalsa(inicial: Preferencia = 'automatico', sistemaEscuro = false) {
  let aoMudarSistema: (escuro: boolean) => void = () => {};
  let aoMudarOutraAba: (preferencia: Preferencia) => void = () => {};
  const pararSistema = vi.fn();
  const pararOutraAba = vi.fn();
  const porta = {
    ler: vi.fn(() => inicial),
    gravar: vi.fn(),
    sistemaEscuro: () => sistemaEscuro,
    observarSistema: (aoMudar: (escuro: boolean) => void) => {
      aoMudarSistema = aoMudar;
      return pararSistema;
    },
    observarOutraAba: (aoMudar: (preferencia: Preferencia) => void) => {
      aoMudarOutraAba = aoMudar;
      return pararOutraAba;
    },
    aplicar: vi.fn(),
  } satisfies PortaDoTema;
  return {
    porta,
    pararSistema,
    pararOutraAba,
    sistemaMudou: (escuro: boolean) => act(() => aoMudarSistema(escuro)),
    outraAbaMudou: (preferencia: Preferencia) => act(() => aoMudarOutraAba(preferencia)),
  };
}

function usar(porta: PortaDoTema) {
  return renderHook(() => useTema(), {
    wrapper: ({ children }: { children: ReactNode }) => <TemaProvider porta={porta}>{children}</TemaProvider>,
  });
}

describe('TemaProvider', () => {
  it('começa com a preferência guardada e aplica o tema resolvido', () => {
    const { porta } = portaFalsa('automatico', true);
    const { result } = usar(porta);
    expect(result.current.preferencia).toBe('automatico');
    expect(result.current.tema).toBe('escuro');
    expect(porta.aplicar).toHaveBeenLastCalledWith('escuro');
  });

  it('escolher grava, aplica e muda o tema', () => {
    const { porta } = portaFalsa('claro');
    const { result } = usar(porta);
    act(() => result.current.escolher('escuro'));
    expect(porta.gravar).toHaveBeenCalledWith('escuro');
    expect(result.current).toMatchObject({ preferencia: 'escuro', tema: 'escuro' });
    expect(porta.aplicar).toHaveBeenLastCalledWith('escuro');
  });

  it('em Automático, segue o sistema quando ele muda', () => {
    const falsa = portaFalsa('automatico', false);
    const { result } = usar(falsa.porta);
    falsa.sistemaMudou(true);
    expect(result.current.tema).toBe('escuro');
    expect(falsa.porta.aplicar).toHaveBeenLastCalledWith('escuro');
  });

  it('em Claro, o sistema mudar não muda nada', () => {
    const falsa = portaFalsa('claro', false);
    const { result } = usar(falsa.porta);
    falsa.sistemaMudou(true);
    expect(result.current.tema).toBe('claro');
    expect(falsa.porta.aplicar).not.toHaveBeenCalledWith('escuro');
  });

  it('a escolha feita em outra aba vale aqui, sem gravar de novo', () => {
    const falsa = portaFalsa('claro');
    const { result } = usar(falsa.porta);
    falsa.outraAbaMudou('escuro');
    expect(result.current).toMatchObject({ preferencia: 'escuro', tema: 'escuro' });
    expect(falsa.porta.gravar).not.toHaveBeenCalled();
  });

  it('ao desmontar, para de observar o sistema e as outras abas', () => {
    const falsa = portaFalsa();
    const { unmount } = usar(falsa.porta);
    unmount();
    expect(falsa.pararSistema).toHaveBeenCalled();
    expect(falsa.pararOutraAba).toHaveBeenCalled();
  });

  it('useTema fora do TemaProvider avisa o erro de montagem', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function Solto() {
      useTema();
      return null;
    }
    expect(() => render(<Solto />)).toThrow('useTema fora do TemaProvider');
  });
});
