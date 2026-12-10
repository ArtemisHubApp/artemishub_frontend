import { screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ABAS } from '../navegacao/abas';
import { MenuLateral } from './MenuLateral';
import { renderComTema as render } from '../../testes/tema';

describe('MenuLateral', () => {
  it('menu mostra as cinco abas, todas prontas', () => {
    render(
      <MemoryRouter initialEntries={['/oraculo']}>
        <MenuLateral abas={ABAS} />
      </MemoryRouter>,
    );
    const menu = within(screen.getByRole('navigation', { name: 'Navegação principal' }));
    // A logo (início) mais as cinco abas.
    expect(menu.getAllByRole('link')).toHaveLength(6);
    expect(menu.getByRole('link', { name: 'Academia Artemis' }).getAttribute('href')).toBe('/academia');
    expect(menu.queryByText('em breve')).toBeNull();
    expect(menu.getByRole('link', { name: 'Rede Artemis' }).getAttribute('href')).toBe('/rede');
    expect(menu.getByRole('link', { name: 'Meus Alvos' })).toBeTruthy();
    expect(menu.getByRole('link', { name: 'Salários & Mercado' })).toBeTruthy();
    const oraculo = menu.getByRole('link', { name: 'Oráculo de Carreira' });
    expect(oraculo.getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('img', { name: 'Artemis Hub' })).toBeTruthy();
  });

  it('aba ainda em construção é anunciada como em breve', () => {
    const abas = ABAS.map((aba) => (aba.caminho === '/academia' ? { ...aba, emBreve: true } : aba));
    render(
      <MemoryRouter>
        <MenuLateral abas={abas} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Academia Artemis, em breve' })).toBeTruthy();
  });

  it('aceita outro rótulo, para não repetir o da navegação principal', () => {
    render(
      <MemoryRouter>
        <MenuLateral abas={ABAS} rotulo="Exemplo de menu lateral" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('navigation', { name: 'Exemplo de menu lateral' })).toBeTruthy();
  });
});
