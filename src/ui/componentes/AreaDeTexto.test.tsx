import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { AreaDeTexto } from './AreaDeTexto';

describe('AreaDeTexto', () => {
  it('liga rótulo, dica e contador ao campo', async () => {
    render(<AreaDeTexto rotulo="Texto" dica="Conte com detalhes." contador="0 de 10 caracteres" maxLength={10} />);
    const campo = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Texto' });
    const ids = (campo.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids).toHaveLength(2);
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual(['Conte com detalhes.', '0 de 10 caracteres']);
    await userEvent.type(campo, 'abcdefghijkl');
    expect(campo.value).toBe('abcdefghij');
  });

  it('com erro, anuncia e marca inválido; passa no axe', async () => {
    const { container } = render(<AreaDeTexto rotulo="Texto" erro="Escreva o texto." />);
    expect(screen.getByRole('alert').textContent).toBe('Escreva o texto.');
    expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('aceita classes extras sem perder as do componente', () => {
    render(<AreaDeTexto rotulo="Texto" className="h-40" />);
    const classes = screen.getByRole('textbox').className;
    expect(classes).toContain('h-40');
    expect(classes).toContain('rounded-campo');
  });
});
