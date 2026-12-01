import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { adiado } from '../testes/servidorFalso';
import { useEnvioUnico } from './useEnvioUnico';

describe('useEnvioUnico', () => {
  it('dois envios antes de a tela atualizar fazem um só; depois libera', async () => {
    const resposta = adiado<undefined>();
    const acao = vi.fn(() => resposta.promessa);
    const { result } = renderHook(() => useEnvioUnico());
    await act(async () => {
      void result.current.enviar(acao);
      void result.current.enviar(acao);
    });
    expect(acao).toHaveBeenCalledOnce();
    expect(result.current.enviando).toBe(true);
    await act(async () => resposta.resolver(undefined));
    expect(result.current.enviando).toBe(false);
    await act(() => result.current.enviar(acao));
    expect(acao).toHaveBeenCalledTimes(2);
  });
});
