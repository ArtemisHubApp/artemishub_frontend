import { describe, expect, it } from 'vitest';
import { alternar, CHAVE_DO_TEMA, COR_DA_BARRA, lerPreferencia, PREFERENCIAS, resolverTema } from './tema';

describe('tema', () => {
  it.each([
    ['automatico', false, 'claro'],
    ['automatico', true, 'escuro'],
    ['claro', false, 'claro'],
    ['claro', true, 'claro'],
    ['escuro', false, 'escuro'],
    ['escuro', true, 'escuro'],
  ] as const)('resolverTema(%s, sistema escuro: %s) é %s', (preferencia, sistemaEscuro, tema) => {
    expect(resolverTema(preferencia, sistemaEscuro)).toBe(tema);
  });

  it('o atalho alterna entre Claro e Escuro, nunca volta a Automático', () => {
    expect(alternar('claro')).toBe('escuro');
    expect(alternar('escuro')).toBe('claro');
  });

  it.each(['automatico', 'claro', 'escuro'] as const)('lê o valor guardado %s', (valor) => {
    expect(lerPreferencia(valor)).toBe(valor);
  });

  it.each([null, '', 'dark', '"escuro"', 'ESCURO', ' claro'])('valor guardado estranho (%j) vira Automático', (valor) => {
    expect(lerPreferencia(valor)).toBe('automatico');
  });

  it('as opções vêm na ordem de Aparência, a chave e as cores da barra são as combinadas', () => {
    expect(PREFERENCIAS).toEqual(['automatico', 'claro', 'escuro']);
    expect(CHAVE_DO_TEMA).toBe('artemis:tema');
    expect(COR_DA_BARRA).toEqual({ claro: '#f5f2e9', escuro: '#140a13' });
  });
});
