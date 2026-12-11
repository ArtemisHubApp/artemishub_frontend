import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { ROTAS_DO_PERFIL } from '../../testes/mercado';
import { montar } from '../../testes/montar';
import { conta, servidorFalso } from '../../testes/servidorFalso';

function abrir(caminho: string) {
  servidorFalso({ 'GET /v1/conta': conta(), ...ROTAS_DO_PERFIL });
  return montar(caminho);
}

const abas = () => screen.getByRole('navigation', { name: 'Seções de Salários & Mercado' });
const menu = () => screen.getByRole('navigation', { name: 'Navegação principal' });

describe('abas de Salários & Mercado', () => {
  beforeEach(() => definirLargura(1440));

  it('em /mercado, Salários é a aba atual e Vagas leva a /mercado/vagas', async () => {
    const { container } = abrir('/mercado');
    await screen.findByRole('heading', { level: 1, name: 'Seu valor, com dados' });
    const salarios = within(abas()).getByRole('link', { name: 'Salários' });
    const vagas = within(abas()).getByRole('link', { name: 'Vagas' });
    expect(salarios.getAttribute('aria-current')).toBe('page');
    expect(vagas.getAttribute('aria-current')).toBeNull();
    expect(vagas.getAttribute('href')).toBe('/mercado/vagas');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('a aba Vagas abre /mercado/vagas, e o menu continua em "Salários & Mercado"', async () => {
    abrir('/mercado');
    await screen.findByRole('heading', { level: 1, name: 'Seu valor, com dados' });
    await userEvent.click(within(abas()).getByRole('link', { name: 'Vagas' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Vagas abertas' })).toBeTruthy();
    expect(within(abas()).getByRole('link', { name: 'Vagas' }).getAttribute('aria-current')).toBe('page');
    expect(within(abas()).getByRole('link', { name: 'Salários' }).getAttribute('aria-current')).toBeNull();
    expect(within(menu()).getByRole('link', { name: 'Salários & Mercado' }).getAttribute('aria-current')).toBe('page');
  });

  it('no celular, as abas também aparecem', async () => {
    definirLargura(375);
    abrir('/mercado/vagas');
    await screen.findByRole('heading', { level: 1, name: 'Vagas abertas' });
    expect(within(abas()).getAllByRole('link')).toHaveLength(2);
  });
});
