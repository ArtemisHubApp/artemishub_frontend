import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { montar } from '../../testes/montar';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

const TODAS = 'DELETE /v1/conversas';

async function abrirConta(rotas: Parameters<typeof servidorFalso>[0] = {}) {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), ...rotas });
  const tela = montar('/conta');
  await screen.findByRole('heading', { level: 1, name: 'Minha conta' });
  return { ...tela, servidor };
}
const cartao = () => screen.getByRole('heading', { level: 2, name: 'Minhas conversas' }).parentElement as HTMLElement;

describe('Minha conta: apagar todas as conversas', () => {
  it('pede confirmação, não apaga ao cancelar e, confirmada, apaga e avisa', async () => {
    const { servidor, container } = await abrirConta({ [TODAS]: responder(204) });
    const usuaria = userEvent.setup();
    await usuaria.click(within(cartao()).getByRole('button', { name: 'Apagar todas as conversas' }));
    expect(within(cartao()).getByText(/Apagar todas as suas conversas\? Não dá para desfazer\./)).toBeTruthy();
    expect(document.activeElement?.textContent).toMatch(/Apagar todas as suas conversas/);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);

    await usuaria.click(within(cartao()).getByRole('button', { name: 'Cancelar' }));
    expect(servidor.quantos(TODAS)).toBe(0);

    await usuaria.click(within(cartao()).getByRole('button', { name: 'Apagar todas as conversas' }));
    await usuaria.click(within(cartao()).getByRole('button', { name: 'Sim, apagar tudo' }));
    await waitFor(() => expect(within(cartao()).getByText('Todas as conversas foram apagadas.')).toBeTruthy());
    expect(servidor.quantos(TODAS)).toBe(1);
    expect(within(cartao()).getByRole('button', { name: 'Apagar todas as conversas' })).toBeTruthy();
  });

  it('se falhar, avisa que não deu para apagar', async () => {
    await abrirConta({ [TODAS]: responder(503) });
    const usuaria = userEvent.setup();
    await usuaria.click(within(cartao()).getByRole('button', { name: 'Apagar todas as conversas' }));
    await usuaria.click(within(cartao()).getByRole('button', { name: 'Sim, apagar tudo' }));
    expect((await within(cartao()).findByRole('alert')).textContent).toMatch(/Não deu para apagar as conversas\..*fora do ar/);
  });
});
