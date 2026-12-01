import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { montar } from '../../testes/montar';
import { conta, responder, semSessao, servidorFalso } from '../../testes/servidorFalso';

const TEXTO = 'Guardamos suas conversas para você consultar depois. <b>sem HTML</b>';

describe('Privacidade', () => {
  it.each([
    ['sem sessão', semSessao],
    ['com sessão', conta()],
    ['sem resposta sobre a sessão', () => 'sem-rede' as const],
  ])('aviso de privacidade é público (%s) e mostra o texto da API', async (_, rotaDaConta) => {
    servidorFalso({ 'GET /v1/conta': rotaDaConta, 'GET /v1/consentimento': responder(200, { texto: TEXTO }) });
    const { container } = montar('/privacidade');
    expect(screen.getByRole('heading', { level: 1, name: 'Aviso de Privacidade' })).toBeTruthy();
    expect(await screen.findByText(TEXTO)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Voltar' }).getAttribute('href')).toBe('/criar-conta');
    expect(document.title).toBe('Aviso de Privacidade · Artemis');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('falha de rede oferece tentar de novo', async () => {
    const servidor = servidorFalso({ 'GET /v1/conta': semSessao, 'GET /v1/consentimento': () => 'sem-rede' });
    montar('/privacidade');
    expect((await screen.findByRole('alert')).textContent).toMatch(/Não foi possível carregar o aviso/);
    servidor.rotas['GET /v1/consentimento'] = responder(200, { texto: TEXTO });
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1, name: 'Aviso de Privacidade' }));
    expect(await screen.findByText(TEXTO)).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
