import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { EstruturaPublica } from './EstruturaPublica';
import { renderComTema as render } from '../../testes/tema';

describe('EstruturaPublica', () => {
  it('põe a marca e o conteúdo dentro do main, com a área segura', async () => {
    document.documentElement.lang = 'pt-BR';
    document.title = 'Teste';
    render(<EstruturaPublica><h1>Tela</h1></EstruturaPublica>);
    const principal = screen.getByRole('main');
    expect(within(principal).getByRole('img', { name: 'Artemis Hub' })).toBeTruthy();
    expect(within(principal).getByRole('heading', { name: 'Tela' })).toBeTruthy();
    expect(principal.className).toContain('px-seguro');
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(await violacoesDeAcessibilidade(document.documentElement)).toEqual([]);
  });
});
