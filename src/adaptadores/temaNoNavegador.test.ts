import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHAVE_DO_TEMA, COR_DA_BARRA } from '../dominio/tema';
import { criarTemaNoNavegador } from './temaNoNavegador';

const barra = () => document.querySelector('meta[name="theme-color"]')?.getAttribute('content');
const icone = () => document.querySelector('link[rel="icon"]')?.getAttribute('href');

const matchMediaOriginal = window.matchMedia;

beforeEach(() => {
  document.head.innerHTML = '<meta name="theme-color" content="#f5f2e9"><link rel="icon" href="/marca/favicon.png">';
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  window.matchMedia = matchMediaOriginal;
  delete document.documentElement.dataset.tema;
});

describe('tema no navegador', () => {
  it('lê e grava a preferência no localStorage', () => {
    const tema = criarTemaNoNavegador(window);
    expect(tema.ler()).toBe('automatico');
    tema.gravar('escuro');
    expect(localStorage.getItem(CHAVE_DO_TEMA)).toBe('escuro');
    expect(tema.ler()).toBe('escuro');
  });

  it('com o armazenamento bloqueado, ler devolve Automático e gravar não quebra', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    const tema = criarTemaNoNavegador(window);
    expect(tema.ler()).toBe('automatico');
    expect(() => tema.gravar('claro')).not.toThrow();
  });

  it('aplicar põe data-tema, a cor da barra e o favicon de cada tema', () => {
    const tema = criarTemaNoNavegador(window);
    tema.aplicar('escuro');
    expect(document.documentElement.dataset.tema).toBe('escuro');
    expect(barra()).toBe(COR_DA_BARRA.escuro);
    expect(icone()).toBe('/marca/favicon-escuro.png');
    tema.aplicar('claro');
    expect(document.documentElement.dataset.tema).toBe('claro');
    expect(barra()).toBe(COR_DA_BARRA.claro);
    expect(icone()).toBe('/marca/favicon.png');
  });

  it('observa o tema do sistema e para quando pedem', () => {
    const ouvintes = new Set<(evento: { matches: boolean }) => void>();
    const consulta = {
      matches: true,
      addEventListener: (_: string, ouvinte: (evento: { matches: boolean }) => void) => ouvintes.add(ouvinte),
      removeEventListener: (_: string, ouvinte: (evento: { matches: boolean }) => void) => ouvintes.delete(ouvinte),
    };
    window.matchMedia = () => consulta as unknown as MediaQueryList;
    const tema = criarTemaNoNavegador(window);
    expect(tema.sistemaEscuro()).toBe(true);
    const aoMudar = vi.fn();
    const parar = tema.observarSistema(aoMudar);
    ouvintes.forEach((ouvinte) => ouvinte({ matches: false }));
    expect(aoMudar).toHaveBeenCalledWith(false);
    parar();
    expect(ouvintes.size).toBe(0);
  });

  it('sem matchMedia, o sistema conta como claro', () => {
    // @ts-expect-error: navegador antigo, sem matchMedia.
    window.matchMedia = undefined;
    const tema = criarTemaNoNavegador(window);
    expect(tema.sistemaEscuro()).toBe(false);
    expect(() => tema.observarSistema(() => {})()).not.toThrow();
  });

  it('a escolha feita em outra aba chega pelo evento storage, só da chave do tema', () => {
    const tema = criarTemaNoNavegador(window);
    const aoMudar = vi.fn();
    const parar = tema.observarOutraAba(aoMudar);
    window.dispatchEvent(new StorageEvent('storage', { key: 'outra', newValue: 'escuro' }));
    window.dispatchEvent(new StorageEvent('storage', { key: CHAVE_DO_TEMA, newValue: 'escuro' }));
    window.dispatchEvent(new StorageEvent('storage', { key: CHAVE_DO_TEMA, newValue: 'roxo' }));
    expect(aoMudar.mock.calls).toEqual([['escuro'], ['automatico']]);
    parar();
    window.dispatchEvent(new StorageEvent('storage', { key: CHAVE_DO_TEMA, newValue: 'claro' }));
    expect(aoMudar).toHaveBeenCalledTimes(2);
  });
});
