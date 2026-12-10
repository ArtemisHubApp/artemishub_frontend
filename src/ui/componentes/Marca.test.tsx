import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderComTema as render } from '../../testes/tema';
import { Marca } from './Marca';

describe('Marca', () => {
  it('o emblema é decorativo e o nome diz "Artemis Hub"', () => {
    const { container } = render(<Marca />);
    const [emblema, nome] = container.querySelectorAll('img');
    expect(emblema?.getAttribute('alt')).toBe('');
    expect(screen.getByRole('img', { name: 'Artemis Hub' })).toBe(nome);
  });

  it('as imagens seguem o endereço base do app', () => {
    const { container } = render(<Marca tamanho="pequena" />);
    const fontes = [...container.querySelectorAll('img')].map((imagem) => imagem.getAttribute('src'));
    expect(fontes).toEqual([`${import.meta.env.BASE_URL}marca/emblema.png`, `${import.meta.env.BASE_URL}marca/nome.png`]);
  });

  it('no escuro, usa o emblema claro (flecha e estrela vermelhas) e o nome vem em texto, com um só "Artemis Hub"', () => {
    const { container } = render(<Marca />, { tema: 'escuro' });
    const imagens = container.querySelectorAll('img');
    expect(imagens).toHaveLength(1);
    expect(imagens[0]?.getAttribute('alt')).toBe('');
    expect(imagens[0]?.getAttribute('src')).toBe(`${import.meta.env.BASE_URL}marca/emblema-escuro.png`);
    expect(container.querySelector('.rounded-full')).toBeNull();
    expect(screen.getByText('Artemis Hub')).toBeTruthy();
    expect(container.textContent).toBe('Artemis Hub');
  });
});
