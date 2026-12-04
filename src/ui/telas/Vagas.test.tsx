import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { faixaNaApi, SEM_DADOS_NA_API } from '../../testes/mercado';
import { montar } from '../../testes/montar';
import {
  COM_DATA,
  pagina,
  ROTAS_DAS_VAGAS,
  salvar,
  SEM_PRAZO,
  tirarDasSalvas,
  URGENTE,
  VAGAS,
} from '../../testes/oportunidades';
import { CHEIO, naApi } from '../../testes/perfil';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

/** As faixas dos cargos das vagas de exemplo: 2124 na Bahia (com dado) e 2112 (sem dado). */
const FAIXAS = {
  'GET /v1/perfil': responder(200, naApi(CHEIO)),
  'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA': responder(200, faixaNaApi()),
  'GET /v1/mercado/faixa?cbo_familia=2112&uf=BA': responder(200, SEM_DADOS_NA_API),
};

async function abrir(caminho = '/mercado/vagas', rotas = {}) {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), ...FAIXAS, ...ROTAS_DAS_VAGAS, ...rotas });
  const tela = montar(caminho);
  await screen.findByRole('heading', { level: 1, name: 'Vagas abertas' });
  return { ...tela, servidor };
}

const cartoes = () => screen.findAllByRole('article');
const cartao = (cargo: string) => screen.getByRole('article', { name: cargo });
const cargos = () => screen.getAllByRole('article').map((c) => within(c).getByRole('heading').textContent);
const total = () => screen.getByRole('status', { name: 'Total de vagas' });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 12));
  definirLargura(1440);
});
afterEach(() => vi.useRealTimers());

describe('Vagas no computador', () => {
  it('lista pelo prazo mais próximo, com etiquetas, prazo, fonte, faixa da RAIS e candidatura', async () => {
    const { container } = await abrir();
    await cartoes();
    expect(cargos()).toEqual(['Analista de dados júnior', 'Engenheira de dados', 'Cientista de dados']);
    expect(total().textContent).toBe('3 vagas');

    const urgente = cartao('Analista de dados júnior');
    expect(within(urgente).getByText('Afirmativa para mulheres')).toBeTruthy();
    expect(within(urgente).getByText('Júnior')).toBeTruthy();
    expect(within(urgente).getByText('Híbrido')).toBeTruthy();
    expect(urgente.textContent).toContain('Empresa Fictícia A · Salvador, BA');
    expect(urgente.textContent).toContain('Fonte: página de carreiras fictícia · vista em 2 dez');
    expect(within(urgente).getByText('Fecha em 3 dias').className).toContain('bg-acao');
    await waitFor(() => expect(urgente.textContent).toContain('R$ 3.900 a R$ 6.200'));
    expect(urgente.textContent).toContain('Faixa do cargo na Bahia (RAIS)');
    expect(
      within(urgente)
        .getByRole('link', { name: /Ver a faixa deste cargo/ })
        .getAttribute('href'),
    ).toBe('/mercado?cbo=212405&uf=BA&cargo=Analista+de+dados+j%C3%BAnior');
    const candidatar = within(urgente).getByRole('link', { name: /Candidatar-se no site/ });
    expect(candidatar.textContent).toContain('(abre em nova aba)');
    expect(candidatar.getAttribute('href')).toBe('https://example.com/vagas/v1');
    expect(candidatar.getAttribute('target')).toBe('_blank');
    expect(candidatar.getAttribute('rel')).toBe('noopener noreferrer');

    const comData = within(cartao('Engenheira de dados')).getByText('Inscrições até 20 dez');
    expect(comData.className).toContain('bg-fundo');
    expect(comData.className).toContain('text-marca');
    expect(within(cartao('Cientista de dados')).getByText('Publicada há 6 dias').className).toContain('bg-fundo');
    // Vaga remota no Brasil todo: a faixa é a do estado do perfil.
    expect(cartao('Cientista de dados').textContent).toContain('Brasil');
    await waitFor(() => expect(cartao('Cientista de dados').textContent).toContain('sem dado na RAIS'));
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('o filtro suspenso de Modelo pede de novo, conta o que ligou e vai para a URL', async () => {
    const remoto = 'GET /v1/oportunidades?tipo=vaga&modelo=remoto&ordem=prazo';
    const { servidor, endereco } = await abrir('/mercado/vagas', {
      [remoto]: responder(200, pagina([SEM_PRAZO])),
    });
    await cartoes();
    await userEvent.click(screen.getByRole('button', { name: 'Modelo' }));
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Modelo' })).getByRole('button', { name: 'Remoto' }),
    );
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1));
    expect(servidor.quantos(remoto)).toBe(1);
    expect(screen.getByRole('button', { name: 'Modelo (1)' })).toBeTruthy();
    expect(endereco()).toBe('/mercado/vagas?modelo=remoto');
    expect(total().textContent).toBe('1 vaga');
  });

  it('"Só afirmativas" liga o filtro e o estado é de escolha única', async () => {
    const afirmativas = 'GET /v1/oportunidades?tipo=vaga&afirmativa=true&ordem=prazo';
    const naBahia = 'GET /v1/oportunidades?tipo=vaga&uf=BA&afirmativa=true&ordem=prazo';
    const { servidor, endereco } = await abrir('/mercado/vagas', {
      [afirmativas]: responder(200, pagina([URGENTE, COM_DATA])),
      [naBahia]: responder(200, pagina([URGENTE])),
    });
    await cartoes();
    const pilula = screen.getByRole('button', { name: 'Só afirmativas' });
    await userEvent.click(pilula);
    expect(pilula.getAttribute('aria-pressed')).toBe('true');
    await waitFor(() => expect(servidor.quantos(afirmativas)).toBe(1));
    await userEvent.click(screen.getByRole('button', { name: 'Estado' }));
    await userEvent.click(within(screen.getByRole('group', { name: 'Estado' })).getByRole('button', { name: 'Bahia' }));
    await waitFor(() => expect(servidor.quantos(naBahia)).toBe(1));
    expect(endereco()).toBe('/mercado/vagas?uf=BA&afirmativas=1');
  });

  it('abre com os filtros que estão na URL', async () => {
    const consulta = 'GET /v1/oportunidades?tipo=vaga&busca=dados&nivel=pleno&nivel=senior&ordem=recentes';
    const { servidor } = await abrir('/mercado/vagas?busca=dados&nivel=pleno,senior&ordem=recentes', {
      [consulta]: responder(200, pagina([COM_DATA, SEM_PRAZO])),
    });
    await cartoes();
    expect(servidor.quantos(consulta)).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Nível (2)' })).toBeTruthy();
    expect(screen.getByRole<HTMLSelectElement>('combobox', { name: 'Ordenar por' }).value).toBe('recentes');
    expect(screen.getByRole<HTMLInputElement>('searchbox', { name: 'Buscar vagas' }).value).toBe('dados');
  });

  it('"Mais recentes" pede e mostra pela data de publicação', async () => {
    const recentes = 'GET /v1/oportunidades?tipo=vaga&ordem=recentes';
    const { endereco } = await abrir('/mercado/vagas', {
      [recentes]: responder(200, pagina([SEM_PRAZO, COM_DATA, URGENTE])),
    });
    await cartoes();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Ordenar por' }), 'recentes');
    await waitFor(() =>
      expect(cargos()).toEqual(['Analista de dados júnior', 'Engenheira de dados', 'Cientista de dados']),
    );
    expect(endereco()).toBe('/mercado/vagas?ordem=recentes');
  });

  it('a busca pede ao backend 300 ms depois da última tecla', async () => {
    const busca = 'GET /v1/oportunidades?tipo=vaga&busca=engenheira&ordem=prazo';
    const { servidor, endereco } = await abrir('/mercado/vagas', { [busca]: responder(200, pagina([COM_DATA])) });
    await cartoes();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar vagas' }), 'engenheira');
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1));
    expect(servidor.quantos(busca)).toBe(1);
    expect(endereco()).toBe('/mercado/vagas?busca=engenheira');
  });

  it('salvar alterna; se falhar, volta e avisa', async () => {
    const { servidor } = await abrir('/mercado/vagas', {
      [salvar('v1')]: responder(204),
      [tirarDasSalvas('v1')]: responder(500, { detail: 'x' }),
    });
    await cartoes();
    const urgente = () => cartao('Analista de dados júnior');
    await userEvent.click(within(urgente()).getByRole('button', { name: 'Salvar a vaga Analista de dados júnior' }));
    const salvo = within(urgente()).getByRole('button', { name: 'Tirar das salvas a vaga Analista de dados júnior' });
    expect(salvo.getAttribute('aria-pressed')).toBe('true');
    await waitFor(() => expect(servidor.quantos(salvar('v1'))).toBe(1));
    await userEvent.click(salvo);
    expect(await screen.findByText('Não deu para salvar. Tente de novo.')).toBeTruthy();
    expect(
      within(urgente())
        .getByRole('button', { name: /^Tirar das salvas/ })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('nas salvas, tirar uma tira da lista; sem nenhuma, diz como salvar', async () => {
    const salvas = 'GET /v1/oportunidades?tipo=vaga&salvas=true&ordem=prazo';
    await abrir('/mercado/vagas?salvas=1', {
      [salvas]: responder(200, pagina([{ ...URGENTE, salva: true }])),
      [tirarDasSalvas('v1')]: responder(204),
    });
    await cartoes();
    expect(screen.getByRole('button', { name: 'Salvas' }).getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(screen.getByRole('button', { name: /^Tirar das salvas/ }));
    expect(await screen.findByText('Você ainda não salvou nenhuma vaga.')).toBeTruthy();
    expect(screen.getByText('Toque em Salvar numa vaga para encontrá-la aqui depois.')).toBeTruthy();
  });

  it('sem vagas com esses filtros, diz isso e sugere tirar filtros', async () => {
    await abrir('/mercado/vagas?modelo=presencial', {
      'GET /v1/oportunidades?tipo=vaga&modelo=presencial&ordem=prazo': responder(200, pagina([])),
    });
    expect(await screen.findByRole('heading', { name: 'Nenhuma vaga com esses filtros' })).toBeTruthy();
    expect(screen.getByText('Tire um filtro ou procure em todos os estados.')).toBeTruthy();
  });

  it('carregando mostra o esqueleto; na falha, tenta de novo', async () => {
    let falhar = true;
    servidorFalso({
      'GET /v1/conta': conta(),
      ...FAIXAS,
      [VAGAS]: () => (falhar ? { status: 500, corpo: { detail: 'x' } } : { status: 200, corpo: pagina([URGENTE]) }),
    });
    montar('/mercado/vagas');
    await screen.findByRole('heading', { level: 1, name: 'Vagas abertas' });
    await userEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(screen.getByText('Não deu para carregar as vagas.')).toBeTruthy();
    falhar = false;
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('article', { name: 'Analista de dados júnior' })).toBeTruthy();
  });

  it('com mais páginas, "Carregar mais" traz as próximas', async () => {
    await abrir('/mercado/vagas', {
      [VAGAS]: responder(200, pagina([URGENTE], 'c2', 2)),
      'GET /v1/oportunidades?tipo=vaga&ordem=prazo&cursor=c2': responder(200, pagina([COM_DATA], null, 2)),
    });
    await cartoes();
    expect(total().textContent).toBe('2 vagas');
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).toBeNull();
  });

  it('link de fora que não é https não vira link', async () => {
    await abrir('/mercado/vagas', {
      [VAGAS]: responder(200, pagina([{ ...URGENTE, url: 'javascript:alert(1)' }])),
    });
    await cartoes();
    expect(within(cartao('Analista de dados júnior')).queryByRole('link', { name: /Candidatar-se/ })).toBeNull();
  });
});
