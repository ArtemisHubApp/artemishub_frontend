import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import codigo from '../../public/tema.js?raw';
import { CHAVE_DO_TEMA, COR_DA_BARRA, lerPreferencia, resolverTema } from './tema';

/** public/tema.js roda antes do app e repete a regra do domínio: as duas cópias têm de dizer o mesmo. */
function rodar(sistemaEscuro: boolean) {
  vi.stubGlobal('matchMedia', (consulta: string) => ({
    matches: consulta === '(prefers-color-scheme: dark)' && sistemaEscuro,
  }));
  new Function(codigo)();
}

beforeEach(() => {
  document.head.innerHTML =
    '<meta name="theme-color" content="#f5f2e9" /><link rel="icon" type="image/png" href="/marca/favicon.png" />';
  delete document.documentElement.dataset.tema;
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('public/tema.js', () => {
  const guardados = [null, 'automatico', 'claro', 'escuro', 'lixo'] as const;
  const casos = guardados.flatMap((guardado) => [false, true].map((sistemaEscuro) => [guardado, sistemaEscuro] as const));

  it.each(casos)('guardado %j com sistema escuro %s dá o mesmo tema que o domínio', (guardado, sistemaEscuro) => {
    if (guardado !== null) localStorage.setItem(CHAVE_DO_TEMA, guardado);
    rodar(sistemaEscuro);
    const tema = resolverTema(lerPreferencia(guardado), sistemaEscuro);
    expect(document.documentElement.dataset.tema).toBe(tema);
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(COR_DA_BARRA[tema]);
    expect(document.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe(
      tema === 'escuro' ? '/marca/favicon-escuro.png' : '/marca/favicon.png',
    );
  });

  it('sem acesso ao armazenamento (Safari privado), segue o sistema sem quebrar', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect(() => rodar(true)).not.toThrow();
    expect(document.documentElement.dataset.tema).toBe('escuro');
  });

  it.each([null, 'escuro'])('sem matchMedia (navegador antigo), com guardado %j, aplica o tema sem quebrar', (guardado) => {
    if (guardado !== null) localStorage.setItem(CHAVE_DO_TEMA, guardado);
    vi.stubGlobal('matchMedia', undefined);
    expect(() => new Function(codigo)()).not.toThrow();
    expect(document.documentElement.dataset.tema).toBe(guardado ?? 'claro');
  });
});
