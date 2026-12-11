import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ListaDeConversas } from './ListaDeConversas';

const conversas = [
  { id: 'a', titulo: 'Salário' },
  { id: 'b', titulo: null },
];
const caminho = (id?: string) => (id ? `/oraculo/${id}` : '/oraculo');

describe('ListaDeConversas', () => {
  it('liga cada conversa e a nova, marca a aberta e avisa a escolha', () => {
    const aoEscolher = vi.fn();
    render(
      <MemoryRouter>
        <ListaDeConversas conversas={conversas} atual="a" caminho={caminho} aoEscolher={aoEscolher} aoCarregarMais={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Nova conversa' }).getAttribute('href')).toBe('/oraculo');
    expect(screen.getByRole('link', { name: 'Salário' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Conversa sem pergunta' }).getAttribute('aria-current')).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: 'Salário' }));
    expect(aoEscolher).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('com aoApagar, cada conversa ganha uma lixeira com nome acessível, e uma linha fina separa as conversas', () => {
    render(
      <MemoryRouter>
        <ListaDeConversas conversas={conversas} caminho={caminho} aoCarregarMais={() => {}} aoApagar={async () => {}} />
      </MemoryRouter>,
    );
    const lixeira = screen.getByRole('button', { name: 'Apagar conversa: Salário' });
    expect(lixeira.textContent).toBe('');
    expect(lixeira.querySelector('svg')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Apagar conversa: Conversa sem pergunta' })).toBeTruthy();
    const itens = screen.getAllByRole('listitem');
    expect(itens[0]?.className).toContain('border-b');
    expect(itens[0]?.className).toContain('last:border-b-0');
  });

  it('com mais páginas, oferece carregar', () => {
    const aoCarregarMais = vi.fn();
    render(
      <MemoryRouter>
        <ListaDeConversas conversas={conversas} caminho={caminho} temMais aoCarregarMais={aoCarregarMais} />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Carregar mais conversas' }));
    expect(aoCarregarMais).toHaveBeenCalledOnce();
  });
});
