import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { faixaNaApi, SEM_DADOS_NA_API } from '../../testes/mercado';
import { montar } from '../../testes/montar';
import { pagina, ROTAS_DAS_VAGAS, SEM_PRAZO, URGENTE } from '../../testes/oportunidades';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

const REMOTO_AFIRMATIVAS = 'GET /v1/oportunidades?tipo=vaga&modelo=remoto&afirmativa=true&ordem=prazo';

async function abrir(caminho = '/mercado/vagas', rotas = {}) {
  const servidor = servidorFalso({
    'GET /v1/conta': conta(),
    'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA': responder(200, faixaNaApi()),
    'GET /v1/mercado/faixa?cbo_familia=2124&uf=SP': responder(200, faixaNaApi({ uf_pedida: 'SP', uf_usada: 'SP' })),
    'GET /v1/mercado/faixa?cbo_familia=2112&uf=SP': responder(200, SEM_DADOS_NA_API),
    ...ROTAS_DAS_VAGAS,
    ...rotas,
  });
  const tela = montar(caminho);
  await screen.findByRole('heading', { level: 1, name: 'Vagas abertas' });
  await screen.findAllByRole('article');
  return { ...tela, servidor };
}

const botaoDeFiltros = () => screen.getByRole('button', { name: /^Filtros/ });
const folha = () => screen.getByRole('dialog', { name: 'Filtros' });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 12));
  definirLargura(375);
});
afterEach(() => vi.useRealTimers());

describe('Vagas no celular', () => {
  it('mostra a busca e o botão de filtros, sem os filtros suspensos', async () => {
    const { container } = await abrir();
    expect(screen.getByRole('searchbox', { name: 'Buscar vagas' })).toBeTruthy();
    expect(botaoDeFiltros().getAttribute('aria-label')).toBe('Filtros');
    expect(botaoDeFiltros().getAttribute('aria-haspopup')).toBe('dialog');
    expect(screen.queryByRole('button', { name: 'Modelo' })).toBeNull();
    expect(screen.getByRole('status', { name: 'Total de vagas' }).textContent).toBe('3 vagas');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('a folha liga filtros, conta no botão, resume a lista e "Ver N vagas" fecha', async () => {
    const { endereco } = await abrir('/mercado/vagas', {
      'GET /v1/oportunidades?tipo=vaga&modelo=remoto&ordem=prazo': responder(200, pagina([SEM_PRAZO, URGENTE])),
      [REMOTO_AFIRMATIVAS]: responder(200, pagina([URGENTE])),
    });
    await userEvent.click(botaoDeFiltros());
    expect(document.body.style.overflow).toBe('hidden');
    await userEvent.click(within(folha()).getByRole('button', { name: 'Remoto' }));
    await userEvent.click(within(folha()).getByRole('checkbox', { name: 'Só vagas afirmativas para mulheres' }));
    const ver = await within(folha()).findByRole('button', { name: 'Ver 1 vaga' });
    await userEvent.click(ver);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(botaoDeFiltros().getAttribute('aria-label')).toBe('Filtros, 2 ligados');
    expect(within(botaoDeFiltros()).getByText('2')).toBeTruthy();
    expect(screen.getByRole('status', { name: 'Total de vagas' }).textContent).toBe('1 vaga · afirmativas, remoto');
    expect(endereco()).toBe('/mercado/vagas?modelo=remoto&afirmativas=1');
    expect(document.activeElement).toBe(botaoDeFiltros());
  });

  it('Esc fecha a folha, o foco fica preso nela e volta ao botão', async () => {
    await abrir();
    await userEvent.click(botaoDeFiltros());
    const fechar = within(folha()).getByRole('button', { name: 'Fechar filtros' });
    expect(document.activeElement).toBe(fechar);
    await userEvent.tab({ shift: true });
    expect(folha().contains(document.activeElement)).toBe(true);
    for (let i = 0; i < 20; i += 1) await userEvent.tab();
    expect(folha().contains(document.activeElement)).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(botaoDeFiltros());
  });

  it('o estado é escolhido num seletor, e "Limpar" tira todos os filtros', async () => {
    const { endereco, servidor } = await abrir('/mercado/vagas?modelo=remoto&afirmativas=1', {
      [REMOTO_AFIRMATIVAS]: responder(200, pagina([URGENTE])),
      'GET /v1/oportunidades?tipo=vaga&uf=BA&modelo=remoto&afirmativa=true&ordem=prazo': responder(
        200,
        pagina([URGENTE]),
      ),
    });
    await userEvent.click(botaoDeFiltros());
    await userEvent.selectOptions(within(folha()).getByRole('combobox', { name: 'Estado' }), 'BA');
    await waitFor(() => expect(endereco()).toBe('/mercado/vagas?uf=BA&modelo=remoto&afirmativas=1'));
    await userEvent.click(within(folha()).getByRole('button', { name: 'Limpar' }));
    await waitFor(() => expect(endereco()).toBe('/mercado/vagas'));
    expect(within(folha()).getByRole('button', { name: 'Remoto' }).getAttribute('aria-pressed')).toBe('false');
    await waitFor(() => expect(servidor.quantos('GET /v1/oportunidades?tipo=vaga&ordem=prazo')).toBeGreaterThan(0));
  });
});
