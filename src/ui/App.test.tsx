import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { definirLargura } from '../testes/largura';
import { App } from './App';

function abrir(caminho: string) {
  render(<MemoryRouter initialEntries={[caminho]}><App /></MemoryRouter>);
}

describe('App', () => {
  it.each([
    ['/alvos', 'Meus Alvos'],
    ['/rede', 'Rede Artemis'],
    ['/academia', 'Academia Artemis'],
    ['/mercado', 'Salários & Mercado'],
  ])('aba em breve %s leva ao aviso e ao botão do Oráculo', async (caminho, nome) => {
    const usuaria = userEvent.setup();
    abrir(caminho);
    expect(screen.getByRole('heading', { level: 1, name: nome })).toBeTruthy();
    expect(screen.getByText('Esta área ainda está em construção.')).toBeTruthy();
    await usuaria.click(screen.getByRole('link', { name: 'Conversar no Oráculo de Carreira' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Oráculo de Carreira' })).toBeTruthy();
  });

  it('o Oráculo mostra o texto aprovado e avisa que está em construção', () => {
    abrir('/oraculo');
    expect(screen.getByText(/Descubra quanto o mercado paga/)).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('em construção');
  });

  it('no computador, o cabeçalho mostra a aba atual', () => {
    definirLargura(1440);
    abrir('/academia');
    expect(screen.getByRole('banner').textContent).toContain('Academia');
  });

  it('o título da página acompanha a aba', async () => {
    const usuaria = userEvent.setup();
    abrir('/oraculo');
    expect(document.title).toBe('Oráculo de Carreira · Artemis');
    await usuaria.click(screen.getByRole('link', { name: 'Rede, em breve' }));
    expect(document.title).toBe('Rede Artemis · Artemis');
  });

  it('ao trocar de aba o foco vai para o título da tela; ao abrir, fica onde estava', async () => {
    const usuaria = userEvent.setup();
    abrir('/oraculo');
    expect(document.activeElement).toBe(document.body);
    await usuaria.click(screen.getByRole('link', { name: 'Academia, em breve' }));
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1, name: 'Academia Artemis' }));
  });

  it('caminho desconhecido vai para o Oráculo', () => {
    abrir('/nao-existe');
    expect(screen.getByRole('heading', { level: 1, name: 'Oráculo de Carreira' })).toBeTruthy();
  });
});
