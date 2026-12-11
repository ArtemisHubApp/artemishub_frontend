import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import {
  ACADEMIA,
  CURSO,
  EVENTO,
  pagina,
  PROGRAMA,
  PROJETO_PAGO,
  ROTAS_DA_ACADEMIA,
  salvar,
} from '../../testes/oportunidades';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

const TODOS_OS_TIPOS = 'tipo=curso&tipo=programa&tipo=projeto&tipo=evento';

async function abrir(caminho = '/academia', rotas = {}) {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), ...ROTAS_DA_ACADEMIA, ...rotas });
  const tela = montar(caminho);
  await screen.findByRole('heading', { level: 1, name: 'Aprenda para avançar' });
  return { ...tela, servidor };
}

const lista = () => screen.getByRole('region', { name: 'Todas as oportunidades' });
const cartoes = () => within(lista()).findAllByRole('article');
const titulos = () =>
  within(lista())
    .getAllByRole('article')
    .map((c) => within(c).getByRole('heading').textContent);
const cartao = (titulo: string) => within(lista()).getByRole('article', { name: titulo });
const fechando = () => screen.queryByRole('region', { name: 'Inscrições fechando' });
const total = () => screen.getByRole('status', { name: 'Total de oportunidades' });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 4, 12));
  definirLargura(1440);
});
afterEach(() => vi.useRealTimers());

describe('Academia no computador', () => {
  it('abre com o título e lista pelo prazo, com tipo, etiquetas, fonte, prazo, salvar e "Ver no site"', async () => {
    const { container } = await abrir();
    expect(screen.getByText('Academia Artemis', { selector: 'p' })).toBeTruthy();
    expect(
      screen.getByText(
        'Cursos, programas, projetos e eventos para mulheres em STEM, reunidos toda semana para apoiar o próximo passo da sua carreira.',
      ),
    ).toBeTruthy();
    await cartoes();
    expect(titulos()).toEqual([
      'Python para análise de dados',
      'Encontro de mulheres em tecnologia',
      'Formação em dados para mulheres',
      'Projeto de código aberto com mentoria',
    ]);
    expect(total().textContent).toBe('4 oportunidades');

    const curso = cartao('Python para análise de dados');
    expect(within(curso).getByText('Curso')).toBeTruthy();
    expect(within(curso).getByText('Online')).toBeTruthy();
    expect(within(curso).getByText('Gratuito')).toBeTruthy();
    expect(curso.textContent).toContain('Instituição Fictícia A');
    expect(curso.textContent).toContain('Fonte: site fictício da instituição · vista em 2 dez');
    expect(within(curso).getByText('Fecha em 3 dias').className).toContain('bg-acao');
    expect(within(curso).getByRole('button', { name: 'Salvar Python para análise de dados' })).toBeTruthy();
    const site = within(curso).getByRole('link', { name: /^Ver no site/ });
    expect(site.getAttribute('href')).toBe('https://example.com/academia/a1');
    expect(site.getAttribute('target')).toBe('_blank');
    expect(site.getAttribute('rel')).toBe('noopener noreferrer');
    expect(site.textContent).toContain('(abre em nova aba)');

    const projeto = cartao('Projeto de código aberto com mentoria');
    expect(within(projeto).getByText('Pago')).toBeTruthy();
    expect(within(projeto).getByText('Publicada há 4 dias')).toBeTruthy();
    const programa = cartao('Formação em dados para mulheres');
    expect(within(programa).getByText('Híbrido')).toBeTruthy();
    expect(within(programa).getByText('Afirmativa para mulheres')).toBeTruthy();

    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('o evento mostra a data num selo, em texto para o leitor de tela', async () => {
    await abrir();
    await cartoes();
    const evento = cartao('Encontro de mulheres em tecnologia');
    expect(within(evento).getByText('Evento')).toBeTruthy();
    expect(within(evento).getByText('Evento em 13 dez')).toBeTruthy();
    expect(within(cartao('Python para análise de dados')).queryByText(/Evento em/)).toBeNull();
  });

  it('"Inscrições fechando" é um carrossel do que fecha em até 14 dias, com setas no computador', async () => {
    await abrir();
    await cartoes();
    const secao = fechando() as HTMLElement;
    expect(within(secao).getByText('Não deixe passar')).toBeTruthy();
    const trilho = within(secao).getByRole('list');
    expect(trilho.className).toContain('snap-x');
    const [primeiro, , terceiro] = within(trilho).getAllByRole('listitem') as [HTMLElement, HTMLElement, HTMLElement];
    expect(
      within(trilho)
        .getAllByRole('heading')
        .map((h) => h.textContent),
    ).toEqual([
      'Python para análise de dados',
      'Encontro de mulheres em tecnologia',
      'Formação em dados para mulheres',
    ]);
    // Até 7 dias, a pílula é de ação; depois, branca.
    expect(within(primeiro).getByText('Fecha em 3 dias').className).toContain('bg-acao');
    expect(within(terceiro).getByText('Inscrições até 16 dez').className).toContain('bg-superficie');
    expect(within(primeiro).getByText('Curso')).toBeTruthy();
    const site = within(primeiro).getByRole('link', { name: /^Ver no site/ });
    expect(site.getAttribute('href')).toBe('https://example.com/academia/a1');
    expect(site.textContent).toContain('Python para análise de dados');

    const rolar = vi.fn();
    trilho.scrollBy = rolar;
    await userEvent.click(within(secao).getByRole('button', { name: 'Próximas' }));
    await userEvent.click(within(secao).getByRole('button', { name: 'Anteriores' }));
    expect(rolar).toHaveBeenCalledTimes(2);
    expect(rolar.mock.calls.at(0)?.[0].left).toBeGreaterThan(0);
    expect(rolar.mock.calls.at(1)?.[0].left).toBeLessThan(0);
  });

  it('a cor do tipo pinta o cartão do carrossel e a faixa da grade, e o tipo continua escrito', async () => {
    await abrir();
    await cartoes();
    const [primeiro, segundo] = within(fechando() as HTMLElement).getAllByRole('listitem') as [HTMLElement, HTMLElement];
    expect(primeiro.className).toContain('bg-tipo-curso');
    expect(segundo.className).toContain('bg-tipo-evento');
    expect(within(primeiro).getByText('Curso').className).toContain('text-tipo-texto');
    expect(within(primeiro).getByRole('heading').className).toContain('text-tipo-titulo');
    expect(within(primeiro).getByRole('link', { name: /^Ver no site/ }).className).toContain('ring-tipo-anel');

    const curso = cartao('Python para análise de dados');
    expect(curso.className).toContain('bg-tipo-curso');
    expect(cartao('Formação em dados para mulheres').className).toContain('bg-tipo-programa');
    expect(cartao('Projeto de código aberto com mentoria').className).toContain('bg-tipo-projeto');
    expect(within(curso).getByText('Curso').className).toContain('text-tipo-texto');
  });

  it('sem nada fechando em 14 dias, a seção não aparece', async () => {
    await abrir('/academia', { [ACADEMIA]: responder(200, pagina([PROJETO_PAGO])) });
    await cartoes();
    expect(fechando()).toBeNull();
  });

  it('as pílulas de tipo pedem só aquele tipo e guardam na URL', async () => {
    const eventos = 'GET /v1/oportunidades?tipo=evento&ordem=prazo';
    const { servidor, endereco } = await abrir('/academia', { [eventos]: responder(200, pagina([EVENTO])) });
    await cartoes();
    const tipos = screen.getByRole('group', { name: 'Tipo' });
    expect(within(tipos).getByRole('button', { name: 'Tudo' }).getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(within(tipos).getByRole('button', { name: 'Eventos' }));
    await waitFor(() => expect(servidor.quantos(eventos)).toBeGreaterThan(0));
    await waitFor(() => expect(titulos()).toEqual(['Encontro de mulheres em tecnologia']));
    expect(within(tipos).getByRole('button', { name: 'Eventos' }).getAttribute('aria-pressed')).toBe('true');
    expect(within(tipos).getByRole('button', { name: 'Tudo' }).getAttribute('aria-pressed')).toBe('false');
    expect(endereco()).toBe('/academia?tipo=evento');
    expect(total().textContent).toBe('1 oportunidade');
  });

  it('um só filtro suspenso "Filtros", com Preço e Formato, e sem as pílulas "Só gratuitos" e "Só online"', async () => {
    const filtrada = `GET /v1/oportunidades?${TODOS_OS_TIPOS}&gratuito=true&formato=online&ordem=prazo`;
    const { servidor, endereco } = await abrir('/academia', { [filtrada]: responder(200, pagina([CURSO])) });
    await cartoes();
    expect(screen.queryByRole('button', { name: 'Só gratuitos' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Só online' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Filtros,/ })).toBeNull();
    const filtros = screen.getByRole('button', { name: 'Filtros' });
    await userEvent.click(filtros);
    const caixa = screen.getByRole('group', { name: 'Filtros' });
    await userEvent.click(
      within(within(caixa).getByRole('group', { name: 'Preço' })).getByRole('button', { name: 'Gratuito' }),
    );
    await userEvent.click(
      within(within(caixa).getByRole('group', { name: 'Formato' })).getByRole('button', { name: 'Online' }),
    );
    await waitFor(() => expect(servidor.quantos(filtrada)).toBeGreaterThan(0));
    expect(screen.getByRole('button', { name: 'Filtros (2)' })).toBeTruthy();
    expect(endereco()).toBe('/academia?preco=gratuito&formato=online');
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Filtros' })).getByRole('button', { name: 'Limpar' }),
    );
    await waitFor(() => expect(endereco()).toBe('/academia'));
  });

  it('abre com os filtros da URL', async () => {
    const cursos = 'GET /v1/oportunidades?tipo=curso&gratuito=false&formato=online&ordem=prazo';
    const { servidor } = await abrir('/academia?tipo=curso&preco=pago&formato=online', {
      [cursos]: responder(200, pagina([PROJETO_PAGO])),
    });
    await cartoes();
    expect(servidor.quantos(cursos)).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Cursos' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Filtros (2)' })).toBeTruthy();
  });

  it('salvar alterna e, nos Salvos, a lista vazia explica como salvar', async () => {
    const salvos = `GET /v1/oportunidades?${TODOS_OS_TIPOS}&salvas=true&ordem=prazo`;
    const { servidor } = await abrir('/academia', {
      [salvar('a1')]: responder(204),
      [salvos]: responder(200, pagina([])),
    });
    await cartoes();
    await userEvent.click(within(cartao('Python para análise de dados')).getByRole('button', { name: /^Salvar/ }));
    await waitFor(() => expect(servidor.quantos(salvar('a1'))).toBe(1));
    expect(
      within(cartao('Python para análise de dados'))
        .getByRole('button', { name: 'Tirar das salvas Python para análise de dados' })
        .getAttribute('aria-pressed'),
    ).toBe('true');

    await userEvent.click(screen.getByRole('button', { name: 'Salvos' }));
    expect(await screen.findByRole('heading', { name: 'Você ainda não salvou nada aqui.' })).toBeTruthy();
    expect(
      screen.getByText('Toque em Salvar num curso, programa, projeto ou evento para encontrá-lo aqui depois.'),
    ).toBeTruthy();
  });

  it('sem resultado com filtros, sugere tirar um filtro', async () => {
    const vazia = `GET /v1/oportunidades?${TODOS_OS_TIPOS}&gratuito=true&ordem=prazo`;
    await abrir('/academia?preco=gratuito', { [vazia]: responder(200, pagina([])) });
    expect(await screen.findByRole('heading', { name: 'Nada com esses filtros' })).toBeTruthy();
    expect(screen.getByText('Tire um filtro para ver mais oportunidades.')).toBeTruthy();
  });

  it('falha ao carregar mostra o aviso e tenta de novo', async () => {
    const { servidor } = await abrir('/academia', { [ACADEMIA]: responder(500, { detail: 'x' }) });
    expect(await screen.findByText('Não deu para carregar as oportunidades.')).toBeTruthy();
    servidor.rotas[ACADEMIA] = ROTAS_DA_ACADEMIA[ACADEMIA];
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await cartoes()).toHaveLength(4);
  });

  it('termina com o bloco "Em breve: mentoria", sem trilhas e sem botão', async () => {
    await abrir();
    await cartoes();
    const breve = screen.getByRole('region', { name: 'Em breve: mentoria' });
    expect(within(breve).queryByRole('button')).toBeNull();
    expect(screen.queryByText(/trilhas/i)).toBeNull();
  });
});

describe('Academia no celular', () => {
  beforeEach(() => definirLargura(375));

  it('os títulos das seções aparecem, o carrossel não tem setas e as pílulas de tipo rolam numa linha', async () => {
    const { container } = await abrir();
    await cartoes();
    expect(screen.getByRole('heading', { level: 2, name: 'Inscrições fechando' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Todas as oportunidades' })).toBeTruthy();
    expect(within(fechando() as HTMLElement).queryByRole('button', { name: 'Próximas' })).toBeNull();
    const tipos = screen.getByRole('group', { name: 'Tipo' });
    expect(tipos.className).toContain('overflow-x-auto');
    expect(tipos.className).toContain('flex-nowrap');
    expect(
      within(tipos)
        .getAllByRole('button')
        .map((b) => b.textContent),
    ).toEqual(['Tudo', 'Cursos', 'Programas', 'Projetos', 'Eventos', 'Salvos']);
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('o botão de filtros abre a folha com Preço e Formato; "Ver N oportunidades" fecha e a contagem fica no botão', async () => {
    const pagos = `GET /v1/oportunidades?${TODOS_OS_TIPOS}&gratuito=false&formato=presencial&formato=hibrido&ordem=prazo`;
    const { endereco } = await abrir('/academia', { [pagos]: responder(200, pagina([PROGRAMA])) });
    await cartoes();
    expect(screen.queryByRole('button', { name: /^Filtros \(/ })).toBeNull();
    const botao = screen.getByRole('button', { name: 'Filtros' });
    expect(botao.getAttribute('aria-haspopup')).toBe('dialog');
    await userEvent.click(botao);
    const folha = screen.getByRole('dialog', { name: 'Filtros' });
    await userEvent.click(
      within(within(folha).getByRole('group', { name: 'Preço' })).getByRole('button', { name: 'Pago' }),
    );
    const formato = within(folha).getByRole('group', { name: 'Formato' });
    await userEvent.click(within(formato).getByRole('button', { name: 'Presencial' }));
    await userEvent.click(within(formato).getByRole('button', { name: 'Híbrido' }));
    await userEvent.click(await within(folha).findByRole('button', { name: 'Ver 1 oportunidade' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(endereco()).toBe('/academia?preco=pago&formato=presencial%2Chibrido');
    const ligado = screen.getByRole('button', { name: 'Filtros, 3 ligados' });
    expect(document.activeElement).toBe(ligado);

    await userEvent.click(ligado);
    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Filtros' })).getByRole('button', { name: 'Limpar' }),
    );
    await waitFor(() => expect(endereco()).toBe('/academia'));
  });
});
