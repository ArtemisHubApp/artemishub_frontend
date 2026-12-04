import { act, renderHook } from '@testing-library/react';
import { StrictMode, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { FaixaDeMercado } from '../../dominio/mercado';
import { MercadoProvider } from './MercadoProvider';
import type { PortaMercado } from './PortaMercado';
import { useFaixasDosCargos, type PedidoDeFaixa } from './useFaixasDosCargos';

const faixa = (familia: string, uf: string): FaixaDeMercado => ({
  familia,
  nomeDaFamilia: null,
  ufPedida: uf,
  ufUsada: uf,
  fonte: 'RAIS fictícia',
  todos: { vinculos: 100, p25: 1000, p50: 2000, p75: 3000 },
  mulheres: null,
  homens: null,
});

/** Responde só quando o teste manda; um pedido abortado falha, como o fetch. */
function portaControlada() {
  const pendentes: { familia: string; uf: string; responder: () => void }[] = [];
  const obterFaixa = vi.fn(
    (familia: string, uf: string, signal?: AbortSignal) =>
      new Promise<FaixaDeMercado>((resolver, rejeitar) => {
        signal?.addEventListener('abort', () => rejeitar(new DOMException('abortado', 'AbortError')));
        pendentes.push({ familia, uf, responder: () => resolver(faixa(familia, uf)) });
      }),
  );
  const porta: PortaMercado = { buscarOcupacoes: async () => [], obterFaixa };
  return { porta, obterFaixa, responderTudo: () => pendentes.splice(0).forEach((p) => p.responder()) };
}

function montar(porta: PortaMercado, inicial: PedidoDeFaixa[]) {
  const envolver = ({ children }: { children: ReactNode }) => (
    <StrictMode>
      <MercadoProvider porta={porta}>{children}</MercadoProvider>
    </StrictMode>
  );
  return renderHook((pedidos: PedidoDeFaixa[]) => useFaixasDosCargos(pedidos), {
    wrapper: envolver,
    initialProps: inicial,
  });
}

describe('useFaixasDosCargos', () => {
  it('um pedido por família e estado, mesmo com várias vagas do mesmo cargo', async () => {
    const { porta, obterFaixa, responderTudo } = portaControlada();
    const { result } = montar(porta, [
      { familia: '2124', uf: 'BA' },
      { familia: '2124', uf: 'BA' },
    ]);
    await act(async () => responderTudo());
    expect(new Set(obterFaixa.mock.calls.map(([f, uf]) => `${f}:${uf}`))).toEqual(new Set(['2124:BA']));
    expect(result.current.get('2124:BA')?.carga).toBe('pronta');
  });

  it('um cargo novo não deixa sem resposta o que já estava a caminho', async () => {
    const { porta, responderTudo } = portaControlada();
    const { result, rerender } = montar(porta, [{ familia: '2124', uf: 'BA' }]);
    rerender([
      { familia: '2124', uf: 'BA' },
      { familia: '2112', uf: 'BA' },
    ]);
    await act(async () => responderTudo());
    expect(result.current.get('2124:BA')?.carga).toBe('pronta');
    expect(result.current.get('2112:BA')?.carga).toBe('pronta');
  });
});
