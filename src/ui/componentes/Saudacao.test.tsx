import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import estilo from '../estilo.css?raw';
import { Saudacao } from './Saudacao';

describe('Saudacao', () => {
  it('é texto em peso médio (500), não negrito, e quebra nome comprido', () => {
    render(<Saudacao texto="Bom dia, Luzia" />);
    const classes = screen.getByText('Bom dia, Luzia').className;
    expect(classes).toContain('font-medium');
    expect(classes).not.toContain('font-bold');
    expect(classes).toContain('wrap-anywhere');
  });

  it('o peso 500 da DM Sans é servido pelo app', () => {
    expect(estilo).toContain("@import '@fontsource/dm-sans/latin-500.css';");
  });
});
