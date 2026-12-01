import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LinkExterno } from './LinkExterno';

describe('LinkExterno', () => {
  it('abre em outra aba com noopener e noreferrer', () => {
    render(<LinkExterno endereco="https://example.com/a">a fonte</LinkExterno>);
    const link = screen.getByRole('link', { name: 'a fonte' });
    expect(link.getAttribute('href')).toBe('https://example.com/a');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
