import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icone, NOMES_DOS_ICONES } from './Icone';

describe('Icone', () => {
  it.each(NOMES_DOS_ICONES)('%s é decorativo e fora do foco', (nome) => {
    const { container } = render(<Icone nome={nome} tamanho={24} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
    expect(svg?.getAttribute('width')).toBe('24');
    expect(svg?.querySelector('path')?.getAttribute('d')).toBeTruthy();
  });
});
