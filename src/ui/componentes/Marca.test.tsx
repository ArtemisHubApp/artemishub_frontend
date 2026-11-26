import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
});
