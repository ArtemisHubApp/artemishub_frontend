import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { DA_ANA, DA_BIA, DA_JULIANA, FEED, pagina, publicacaoNaApi, ROTAS_DA_REDE } from '../../testes/rede';
import { adiado, conta, responder, servidorFalso, type RespostaFalsa } from '../../testes/servidorFalso';

async function abrir(caminho = '/rede', rotas = {}) {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), ...ROTAS_DA_REDE, ...rotas });
  const tela = montar(caminho);
  await screen.findByRole('heading', { level: 1, name: 'Juntas, a gente vai mais longe' });
  return { ...tela, servidor };
}

const publicacao = (apelido: string) => screen.getByRole('article', { name: apelido });
const filtro = (nome: string) =>
  within(screen.getByRole('group', { name: 'Filtrar por tema' })).getByRole('button', { name: nome });

describe('Rede Artemis: feed', () => {
  it('abre com as três publicações, sem e-mail, e a imagem com a descrição', async () => {
    const { container } = await abrir();
    const daAna = await screen.findByRole('article', { name: 'Ana' });
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(daAna.textContent).toContain('Dados e IA');
    expect(daAna.textContent).toContain('Carreira');
    const imagem = within(daAna).getByRole('img', { name: DA_ANA.imagem?.descricao ?? '' });
    expect(imagem.getAttribute('src')).toBe('/api/v1/rede/imagens/p1');
    expect(container.textContent).not.toMatch(/@/);
    expect(filtro('Para você').getAttribute('aria-pressed')).toBe('true');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('sem descrição, o texto alternativo diz quem enviou', async () => {
    const semDescricao = publicacaoNaApi({ imagem: { url: '/v1/rede/imagens/p1', descricao: null } });
    await abrir('/rede', { [FEED]: responder(200, pagina([semDescricao])) });
    expect(await screen.findByRole('img', { name: 'Imagem enviada por Ana' })).toBeTruthy();
  });

  it('o filtro vai para a URL e pede só aquele tema', async () => {
    const { servidor } = await abrir('/rede', {
      'GET /v1/rede/publicacoes?tema=trocas': responder(200, pagina([DA_BIA])),
    });
    await screen.findByRole('article', { name: 'Ana' });
    await userEvent.click(filtro('Trocas'));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1));
    expect(filtro('Trocas').getAttribute('aria-pressed')).toBe('true');
    expect(servidor.quantos('GET /v1/rede/publicacoes?tema=trocas')).toBe(1);
  });

  it('trocar de filtro com a página anterior atrasada: a resposta velha não entra', async () => {
    const lenta = adiado();
    await abrir('/rede', {
      [FEED]: () => lenta.promessa,
      'GET /v1/rede/publicacoes?tema=mentoria': responder(200, pagina([DA_JULIANA])),
    });
    await userEvent.click(filtro('Mentoria'));
    await screen.findByRole('article', { name: 'Juliana' });
    lenta.resolver({ status: 200, corpo: pagina([DA_ANA, DA_BIA]) });
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('abrir direto em Salvas marca o filtro; vazio diz como salvar', async () => {
    await abrir('/rede?salvas=1', { 'GET /v1/rede/publicacoes?salvas=true': responder(200, pagina([])) });
    expect(await screen.findByText('Você ainda não salvou nenhuma publicação.')).toBeTruthy();
    expect(screen.getByText('Toque no marcador de uma publicação para encontrá-la aqui depois.')).toBeTruthy();
    expect(filtro('Salvas').getAttribute('aria-pressed')).toBe('true');
  });

  it('Mentoria vazio convida a criar', async () => {
    await abrir('/rede?tema=mentoria', { 'GET /v1/rede/publicacoes?tema=mentoria': responder(200, pagina([])) });
    expect(await screen.findByText('Ainda não há publicações em Mentoria.')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Criar publicação' }).length).toBeGreaterThan(0);
  });

  it('curtir muda o total na hora; com o PUT falhando, volta e avisa', async () => {
    const { servidor } = await abrir('/rede', {
      'PUT /v1/rede/publicacoes/p2/curtida': responder(200, { curtidas: 6, curtida: true }),
      'PUT /v1/rede/publicacoes/p1/curtida': responder(500),
    });
    await screen.findByRole('article', { name: 'Bia' });
    await userEvent.click(within(publicacao('Bia')).getByRole('button', { name: /Curtir a publicação de Bia/ }));
    const curtido = within(publicacao('Bia')).getByRole('button', {
      name: 'Descurtir a publicação de Bia, 6 curtidas',
    });
    expect(curtido.getAttribute('aria-pressed')).toBe('true');
    expect(servidor.quantos('PUT /v1/rede/publicacoes/p2/curtida')).toBe(1);

    await userEvent.click(within(publicacao('Ana')).getByRole('button', { name: /Curtir a publicação de Ana, 12/ }));
    await screen.findByText('Não deu para salvar. Tente de novo.');
    expect(
      within(publicacao('Ana')).getByRole('button', { name: 'Curtir a publicação de Ana, 12 curtidas' }),
    ).toBeTruthy();
  });

  it('dois cliques rápidos com o primeiro lento: o total final bate com o botão', async () => {
    const primeira = adiado<RespostaFalsa>();
    await abrir('/rede', {
      'PUT /v1/rede/publicacoes/p2/curtida': () => primeira.promessa,
      'DELETE /v1/rede/publicacoes/p2/curtida': responder(200, { curtidas: 5, curtida: false }),
    });
    await screen.findByRole('article', { name: 'Bia' });
    await userEvent.click(within(publicacao('Bia')).getByRole('button', { name: /Curtir a publicação de Bia/ }));
    await userEvent.click(within(publicacao('Bia')).getByRole('button', { name: /Descurtir a publicação de Bia/ }));
    primeira.resolver({ status: 200, corpo: { curtidas: 6, curtida: true } });
    await new Promise((r) => setTimeout(r, 20));
    const botao = within(publicacao('Bia')).getByRole('button', { name: 'Curtir a publicação de Bia, 5 curtidas' });
    expect(botao.getAttribute('aria-pressed')).toBe('false');
  });

  it('salvar vira "Salva"; tirar das salvas no filtro Salvas tira da lista', async () => {
    const salvaDaBia = { ...DA_BIA, salva: true };
    await abrir('/rede', {
      'PUT /v1/rede/publicacoes/p1/salva': responder(200, { salva: true }),
      'GET /v1/rede/publicacoes?salvas=true': responder(200, pagina([salvaDaBia])),
      'DELETE /v1/rede/publicacoes/p2/salva': responder(200, { salva: false }),
    });
    await screen.findByRole('article', { name: 'Ana' });
    // No celular o botão mostra só o marcador; a palavra aparece a partir de sm.
    const palavra = within(publicacao('Ana')).getByRole('button', { name: 'Salvar a publicação de Ana' }).querySelector('span');
    expect(palavra?.className).toContain('hidden sm:inline');
    await userEvent.click(within(publicacao('Ana')).getByRole('button', { name: 'Salvar a publicação de Ana' }));
    expect(
      within(publicacao('Ana')).getByRole('button', { name: 'Tirar das salvas a publicação de Ana' }).textContent,
    ).toContain('Salva');
    await userEvent.click(filtro('Salvas'));
    await screen.findByRole('article', { name: 'Bia' });
    await userEvent.click(
      within(publicacao('Bia')).getByRole('button', { name: 'Tirar das salvas a publicação de Bia' }),
    );
    expect(screen.queryByRole('article', { name: 'Bia' })).toBeNull();
    expect(await screen.findByText('Você ainda não salvou nenhuma publicação.')).toBeTruthy();
  });

  it('"Excluir" só na dela; confirmar exclui e "Manter" fecha', async () => {
    const { servidor } = await abrir('/rede', {
      'DELETE /v1/rede/publicacoes/p3': responder(204),
    });
    await screen.findByRole('article', { name: 'Juliana' });
    expect(within(publicacao('Ana')).queryByRole('button', { name: 'Excluir publicação' })).toBeNull();
    await userEvent.click(within(publicacao('Juliana')).getByRole('button', { name: 'Excluir publicação' }));
    const confirmacao = screen.getByRole('alertdialog', { name: 'Excluir publicação' });
    expect(confirmacao.textContent).toContain('Excluir esta publicação? Ela e os comentários somem para todas.');
    await userEvent.click(within(confirmacao).getByRole('button', { name: 'Manter' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();

    await userEvent.click(within(publicacao('Juliana')).getByRole('button', { name: 'Excluir publicação' }));
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(screen.queryByRole('article', { name: 'Juliana' })).toBeNull());
    expect(servidor.quantos('DELETE /v1/rede/publicacoes/p3')).toBe(1);
  });

  it('"Carregar mais" pede o cursor e acrescenta no fim', async () => {
    const { servidor } = await abrir('/rede', {
      [FEED]: responder(200, pagina([DA_ANA, DA_BIA], 'cur')),
      'GET /v1/rede/publicacoes?cursor=cur': responder(200, pagina([DA_JULIANA])),
    });
    await screen.findByRole('article', { name: 'Ana' });
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }));
    await screen.findByRole('article', { name: 'Juliana' });
    expect(screen.getAllByRole('article').map((a) => a.getAttribute('aria-labelledby'))).toEqual([
      'autora-p1',
      'autora-p2',
      'autora-p3',
    ]);
    expect(servidor.quantos('GET /v1/rede/publicacoes?cursor=cur')).toBe(1);
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).toBeNull();
  });

  it('o texto dela é sempre texto, nunca HTML', async () => {
    const perigosa = publicacaoNaApi({ texto: '<img src=x onerror=alert(1)>', imagem: null });
    await abrir('/rede', { [FEED]: responder(200, pagina([perigosa])) });
    const artigo = await screen.findByRole('article', { name: 'Ana' });
    expect(artigo.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(artigo.querySelector('img')).toBeNull();
  });

  it('falha ao carregar oferece tentar de novo', async () => {
    await abrir('/rede', { [FEED]: responder(500) });
    expect(await screen.findByText('Não deu para carregar a Rede.')).toBeTruthy();
  });

  it.each([
    [375, 'Rede', 'Academia, em breve'],
    [1440, 'Rede Artemis', 'Academia Artemis, em breve'],
  ])('com %i px, a Rede deixa de ser "em breve" e sobra só a Academia', async (largura, aba, emBreve) => {
    definirLargura(largura);
    await abrir();
    expect(screen.getByRole('link', { name: aba }).getAttribute('aria-current')).toBe('page');
    expect(
      screen.getAllByRole('link', { name: /em breve/ }).map((l) => l.getAttribute('aria-label') ?? l.textContent),
    ).toHaveLength(1);
    expect(screen.getByRole('link', { name: emBreve })).toBeTruthy();
  });
});
