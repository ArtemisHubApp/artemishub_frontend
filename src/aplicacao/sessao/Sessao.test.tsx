import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { adiado, USUARIA } from '../../testes/servidorFalso';
import type { Usuaria } from '../../dominio/usuaria';
import type { PortaSessao } from './PortaSessao';
import { SessaoProvider, useSessao } from './Sessao';

function portaFalsa(trocas: Partial<PortaSessao> = {}) {
  let avisar = () => {};
  const porta: PortaSessao = {
    obterUsuaria: vi.fn().mockResolvedValue(USUARIA),
    entrar: vi.fn().mockResolvedValue(undefined),
    sair: vi.fn().mockResolvedValue(undefined),
    cadastrar: vi.fn().mockResolvedValue(undefined),
    textoDoConsentimento: vi.fn().mockResolvedValue('Texto.'),
    aoExpirar: (ouvinte) => {
      avisar = ouvinte;
      return () => {};
    },
    ...trocas,
  };
  return { porta, expirar: () => avisar() };
}

async function montarSessao(porta: PortaSessao) {
  const tela = renderHook(() => useSessao(), {
    wrapper: ({ children }: { children: ReactNode }) => <SessaoProvider porta={porta}>{children}</SessaoProvider>,
  });
  await act(async () => {});
  return tela;
}

describe('useSessao', () => {
  it('começa carregando e termina com a usuária da sessão', async () => {
    const resposta = adiado<Usuaria | null>();
    const { porta } = portaFalsa({ obterUsuaria: () => resposta.promessa });
    const { result } = await montarSessao(porta);
    expect(result.current.carregando).toBe(true);
    await act(async () => resposta.resolver(USUARIA));
    expect(result.current).toMatchObject({ carregando: false, usuaria: USUARIA, expirou: false });
  });

  it('sair limpa a usuária e ignora a resposta de um entrar atrasado', async () => {
    const atrasada = adiado<Usuaria | null>();
    const obterUsuaria = vi.fn().mockResolvedValueOnce(null).mockReturnValueOnce(atrasada.promessa);
    const { porta } = portaFalsa({ obterUsuaria });
    const { result } = await montarSessao(porta);
    let entrada!: Promise<void>;
    await act(async () => {
      entrada = result.current.entrar('juliana@example.com', 'senha-segura');
    });
    await act(() => result.current.sair());
    await act(async () => {
      atrasada.resolver(USUARIA);
      await entrada;
    });
    expect(result.current.usuaria).toBeNull();
  });

  it('sair que falha não desloga', async () => {
    const { porta } = portaFalsa({ sair: vi.fn().mockRejectedValue(new Error('sem rede')) });
    const { result } = await montarSessao(porta);
    await act(async () => {
      await result.current.sair().catch(() => {});
    });
    expect(result.current.usuaria).toEqual(USUARIA);
  });

  it('quando a porta avisa que a sessão acabou, a usuária sai e `expirou` fica verdadeiro', async () => {
    const { porta, expirar } = portaFalsa();
    const { result } = await montarSessao(porta);
    act(expirar);
    expect(result.current).toMatchObject({ usuaria: null, expirou: true });
  });

  it('aviso de sessão encerrada sem ninguém logada não vira "expirou"', async () => {
    const { porta, expirar } = portaFalsa({ obterUsuaria: vi.fn().mockResolvedValue(null) });
    const { result } = await montarSessao(porta);
    act(expirar);
    expect(result.current.expirou).toBe(false);
  });
});
