import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { abrirOraculo, ABRIR, BOAS_VINDAS, caminhoDa, CONVERSA, detalhe, pagina, SEGUNDA } from '../../testes/conversas';
import { definirLargura } from '../../testes/largura';
import { responder } from '../../testes/servidorFalso';

const APAGAR = `DELETE ${caminhoDa()}`;
const lista = () => screen.getByRole('region', { name: 'Suas conversas' });
const nomes = () => within(lista()).queryAllByRole('link').map((link) => link.textContent);
const apagarDa = (titulo: string) => within(lista()).getByRole('button', { name: `Apagar conversa: ${titulo}` });

describe('Oráculo: apagar conversa', () => {
  it('pede confirmação, não apaga ao cancelar e, confirmada, tira da lista e leva o foco para a lista', async () => {
    definirLargura(1440);
    const { servidor, container } = await abrirOraculo('/oraculo', {
      'GET /v1/conversas': pagina([CONVERSA, SEGUNDA]),
      [APAGAR]: responder(204),
    });
    await waitFor(() => expect(nomes()).toEqual(['Salário em SP', 'Licença', 'Nova conversa']));
    const usuaria = userEvent.setup();

    await usuaria.click(apagarDa('Salário em SP'));
    expect(within(lista()).getByText(/Apagar esta conversa\? Não dá para desfazer\./)).toBeTruthy();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    await usuaria.click(within(lista()).getByRole('button', { name: 'Cancelar' }));
    expect(servidor.quantos(APAGAR)).toBe(0);
    expect(nomes()).toEqual(['Salário em SP', 'Licença', 'Nova conversa']);
    expect(document.activeElement).toBe(apagarDa('Salário em SP'));

    await usuaria.click(apagarDa('Salário em SP'));
    servidor.rotas['GET /v1/conversas'] = pagina([SEGUNDA]);
    await usuaria.click(within(lista()).getByRole('button', { name: 'Sim, apagar' }));
    await waitFor(() => expect(nomes()).toEqual(['Licença', 'Nova conversa']));
    expect(servidor.quantos(APAGAR)).toBe(1);
    expect(lista().contains(document.activeElement)).toBe(true);
  });

  it('apagar a conversa aberta leva à conversa nova', async () => {
    definirLargura(1440);
    const { servidor } = await abrirOraculo(`/oraculo/${CONVERSA.id}`, {
      'GET /v1/conversas': pagina([CONVERSA, SEGUNDA]),
      [ABRIR]: detalhe(),
      [APAGAR]: responder(204),
    });
    await waitFor(() => expect(nomes()).toContain('Salário em SP'));
    servidor.rotas['GET /v1/conversas'] = pagina([SEGUNDA]);
    const leiturasAntes = servidor.quantos(ABRIR);
    const usuaria = userEvent.setup();
    await usuaria.click(apagarDa('Salário em SP'));
    await usuaria.click(within(lista()).getByRole('button', { name: 'Sim, apagar' }));
    await waitFor(() => expect(nomes()).toEqual(['Licença', 'Nova conversa']));
    expect(await screen.findByText(BOAS_VINDAS)).toBeTruthy();
    // A conversa apagada não é lida de novo.
    expect(servidor.quantos(ABRIR)).toBe(leiturasAntes);
  });

  it('se não conseguir apagar, avisa e a conversa continua na lista', async () => {
    definirLargura(1440);
    await abrirOraculo('/oraculo', { 'GET /v1/conversas': pagina([CONVERSA]), [APAGAR]: responder(503) });
    await waitFor(() => expect(nomes()).toContain('Salário em SP'));
    const usuaria = userEvent.setup();
    await usuaria.click(apagarDa('Salário em SP'));
    await usuaria.click(within(lista()).getByRole('button', { name: 'Sim, apagar' }));
    expect((await within(lista()).findByRole('alert')).textContent).toMatch(/Não deu para apagar a conversa\..*fora do ar/);
    expect(nomes()).toEqual(['Salário em SP', 'Nova conversa']);
  });
});
