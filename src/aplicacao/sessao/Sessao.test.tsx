import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { adiado, USUARIA } from '../../testes/servidorFalso';
import type { Usuaria } from '../../dominio/usuaria';
import { ContaTrocada, ErroApi } from '../erros';
import type { PortaSessao } from './PortaSessao';
import { SessaoProvider, useSessao } from './Sessao';

const DADOS = { nome: 'Ju', email: 'a@example.com', senha: 'senha-segura', consentimento: true };

function portaFalsa(trocas: Partial<PortaSessao> = {}) {
  let avisar = () => {};
  const porta: PortaSessao = {
    obterUsuaria: vi.fn().mockResolvedValue(USUARIA),
    entrar: vi.fn().mockResolvedValue(undefined),
    sair: vi.fn().mockResolvedValue(undefined),
    cadastrar: vi.fn().mockResolvedValue(undefined),
    textoDoConsentimento: vi.fn().mockResolvedValue('Texto.'),
    renomear: vi.fn().mockResolvedValue({ ...USUARIA, nome: 'Bia' }),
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

  it('uma operação que grava cookie por vez: o segundo login é ignorado enquanto o primeiro não volta', async () => {
    const login = adiado<undefined>();
    const entrar = vi.fn(() => login.promessa);
    const { porta } = portaFalsa({ obterUsuaria: vi.fn().mockResolvedValueOnce(null).mockResolvedValue(USUARIA), entrar });
    const { result } = await montarSessao(porta);
    await act(async () => {
      void result.current.entrar('a@example.com', 'senha-segura', () => true);
      void result.current.entrar('b@example.com', 'senha-segura', () => true);
    });
    await act(() => result.current.criarConta(DADOS, () => true));
    expect(result.current.enviando).toBe(true);
    expect(entrar).toHaveBeenCalledOnce();
    expect(porta.cadastrar).not.toHaveBeenCalled();
    await act(async () => login.resolver(undefined));
    expect(result.current).toMatchObject({ enviando: false, usuaria: USUARIA });
  });

  it('sair espera o login pendente, para o cookie dele não chegar depois', async () => {
    const login = adiado<undefined>();
    const { porta } = portaFalsa({
      obterUsuaria: vi.fn().mockResolvedValueOnce(null).mockResolvedValue(USUARIA),
      entrar: () => login.promessa,
    });
    const { result } = await montarSessao(porta);
    let saida!: Promise<void>;
    await act(async () => {
      void result.current.entrar('a@example.com', 'senha-segura', () => true);
      saida = result.current.sair(USUARIA.id);
    });
    expect(porta.sair).not.toHaveBeenCalled();
    await act(async () => {
      login.resolver(undefined);
      await saida;
    });
    expect(porta.sair).toHaveBeenCalledOnce();
    expect(result.current).toMatchObject({ usuaria: null, saiu: true });
  });

  it.each([
    ['o login não respondeu e a conferência também não', vi.fn().mockRejectedValue(new ErroApi(0, undefined, true))],
    ['o login foi aceito e a conferência falhou', vi.fn().mockResolvedValue(undefined)],
  ])('sem saber se há sessão (%s), não mostra o login como se não houvesse', async (_, entrar) => {
    const obterUsuaria = vi.fn().mockResolvedValueOnce(null).mockRejectedValue(new ErroApi(0, undefined, true));
    const { porta } = portaFalsa({ obterUsuaria, entrar });
    const { result } = await montarSessao(porta);
    await act(() => result.current.entrar('a@example.com', 'senha-segura', () => true));
    expect(result.current.duvida).toMatchObject({ tipo: 'semConferir' });
    // A tela de entrar continua montada: nada de tela de falha nem de "carregando".
    expect(result.current).toMatchObject({ falha: null, carregando: false, usuaria: null });
  });

  it('sair ocupa a mesma fila: um pedido só, e nenhum login enquanto não volta', async () => {
    const saida = adiado<undefined>();
    const sair = vi.fn(() => saida.promessa);
    const { porta } = portaFalsa({ sair });
    const { result } = await montarSessao(porta);
    await act(async () => {
      void result.current.sair(USUARIA.id);
      void result.current.sair(USUARIA.id);
    });
    await act(() => result.current.entrar('a@example.com', 'senha-segura', () => true));
    expect(sair).toHaveBeenCalledOnce();
    expect(porta.entrar).not.toHaveBeenCalled();
    expect(result.current.enviando).toBe(true);
    await act(async () => saida.resolver(undefined));
    expect(result.current).toMatchObject({ enviando: false, usuaria: null, saiu: true });
  });

  it('sair que falha não desloga', async () => {
    const { porta } = portaFalsa({ sair: vi.fn().mockRejectedValue(new Error('sem rede')) });
    const { result } = await montarSessao(porta);
    await act(async () => {
      await result.current.sair(USUARIA.id).catch(() => {});
    });
    expect(result.current.usuaria).toEqual(USUARIA);
  });

  it('o nome só vale para a conta que está na tela', async () => {
    const outra = { ...USUARIA, id: 'outra-conta', nome: 'Marina' };
    const { porta } = portaFalsa({ obterUsuaria: vi.fn().mockResolvedValue(outra) });
    const { result } = await montarSessao(porta);
    // Pedido de um salvamento da conta anterior.
    await act(() => result.current.renomear(USUARIA.id, 'Bia').catch(() => {}));
    expect(porta.renomear).not.toHaveBeenCalled();
    expect(result.current.usuaria).toEqual(outra);
  });

  it('se a resposta é de outra conta, relê a sessão e avisa em vez de dar como salvo', async () => {
    const outra = { ...USUARIA, id: 'outra-conta', nome: 'Marina' };
    const { porta } = portaFalsa({
      // A abertura da tela e a leitura antes de gravar ainda veem a conta pedida.
      obterUsuaria: vi.fn().mockResolvedValueOnce(USUARIA).mockResolvedValueOnce(USUARIA).mockResolvedValue(outra),
      renomear: vi.fn().mockResolvedValue({ ...outra, nome: 'Bia' }),
    });
    const { result } = await montarSessao(porta);
    let erro: unknown;
    await act(() => result.current.renomear(USUARIA.id, 'Bia').catch((recebido: unknown) => {
      erro = recebido;
    }));
    expect(erro).toBeInstanceOf(ContaTrocada);
    expect(result.current).toMatchObject({ usuaria: outra, contaTrocada: 'talvezGravado' });
  });

  it('um salvamento por vez: pedir de novo devolve o mesmo', async () => {
    const resposta = adiado<Usuaria>();
    const renomear = vi.fn(() => resposta.promessa);
    const { porta } = portaFalsa({ renomear });
    const { result } = await montarSessao(porta);
    await act(async () => {
      void result.current.renomear(USUARIA.id, 'Bia');
      void result.current.renomear(USUARIA.id, 'Bia');
    });
    expect(renomear).toHaveBeenCalledOnce();
    expect(result.current.salvandoNome).toBe(true);
    await act(async () => resposta.resolver({ ...USUARIA, nome: 'Bia' }));
    expect(result.current).toMatchObject({ salvandoNome: false, usuaria: { nome: 'Bia' } });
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
