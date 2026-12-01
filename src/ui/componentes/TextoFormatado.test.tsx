import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { TextoFormatado } from './TextoFormatado';

const RESPOSTA = [
  '## Resumo',
  'A mediana é *bruta* [RAIS].',
  '',
  '**Fontes**',
  '- FONTE 1: [Lei 14.611](https://example.com/lei)',
  '- https://example.com/um-endereco-bem-longo',
  '',
  '3. terceiro',
  '7. sétimo',
].join('\n');

describe('TextoFormatado', () => {
  it('mostra título, ênfase e listas com os elementos que o leitor de tela entende', async () => {
    const { container } = render(<TextoFormatado texto={RESPOSTA} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Resumo' })).toBeTruthy();
    expect(container.querySelector('em')?.textContent).toBe('bruta');
    expect(container.querySelector('strong')?.textContent).toBe('Fontes');
    expect(container.querySelectorAll('ul > li')).toHaveLength(2);
    // O número vem como foi escrito: pode ser o de um artigo ou inciso.
    expect([...container.querySelectorAll('ol > li')].map((item) => item.getAttribute('value'))).toEqual(['3', '7']);
    // As marcas visuais ficam: sem elas, o Safari deixa de anunciar a lista.
    expect(container.querySelector('ul')?.className).toContain('list-disc');
    expect(container.querySelector('ol')?.className).toContain('list-decimal');
    expect(container.textContent).toContain('[RAIS]');
    expect(container.textContent).not.toMatch(/\*|##|\]\(/);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('link https abre em outra aba, sem entregar a janela nem o endereço de origem', () => {
    render(<TextoFormatado texto={RESPOSTA} />);
    const links = screen.getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Lei 14.611 (example.com)', 'https://example.com/lei'],
      ['https://example.com/um-endereco-bem-longo', 'https://example.com/um-endereco-bem-longo'],
    ]);
    for (const link of links) {
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.getAttribute('target')).toBe('_blank');
    }
  });

  it('HTML, imagem e outros endereços aparecem como texto', () => {
    const perigoso = '<img src=x onerror=alert(1)> <b>oi</b>\n![i](https://example.com/i.png) [x](javascript:alert(2))';
    const { container } = render(<TextoFormatado texto={perigoso} />);
    expect(container.querySelector('img, b, script, a')).toBeNull();
    expect(container.querySelector('p')?.textContent).toBe(perigoso);
    expect(container.querySelector('p')?.className).toContain('whitespace-pre-wrap');
  });
});
