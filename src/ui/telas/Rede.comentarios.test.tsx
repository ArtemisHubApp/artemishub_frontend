import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { montar } from '../../testes/montar';
import { comentarioNaApi, ROTAS_DA_REDE } from '../../testes/rede';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

const DA_ANA = 'GET /v1/rede/publicacoes/p1/comentarios';
const COMENTAR = 'POST /v1/rede/publicacoes/p1/comentarios';
const TEXTO_DA_BIA = 'Que bom! Você levou a mediana ou o 75º percentil como pedido?';
const TEXTO_DA_JULIANA = 'Pedi perto do 75º e fechamos acima da mediana.';
const LISTA = [
  comentarioNaApi(),
  comentarioNaApi({
    id: 'c2',
    autora: { apelido: 'Juliana', area: 'Dados e IA' },
    texto: 'Pedi perto do 75º e fechamos acima da mediana.',
    criado_em: '2026-12-04T14:20:00Z',
    meu: true,
  }),
];

async function abrir(rotas = {}) {
  const servidor = servidorFalso({
    'GET /v1/conta': conta(),
    ...ROTAS_DA_REDE,
    [DA_ANA]: responder(200, { comentarios: LISTA }),
    ...rotas,
  });
  const tela = montar('/rede');
  const artigo = await screen.findByRole('article', { name: 'Ana' });
  return { ...tela, servidor, artigo };
}

const botaoDeComentarios = (artigo: HTMLElement) =>
  within(artigo).getByRole('button', { name: /comentários na publicação de Ana/ });
const campo = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Escreva um comentário' });

describe('Rede Artemis: comentários', () => {
  it('o botão diz quantos e abre a lista em ordem', async () => {
    const { artigo, container } = await abrir();
    const botao = botaoDeComentarios(artigo);
    expect(botao.getAttribute('aria-label')).toBe('2 comentários na publicação de Ana');
    expect(botao.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(botao);
    expect(botao.getAttribute('aria-expanded')).toBe('true');
    const secao = screen.getByRole('region', { name: 'Comentários da publicação de Ana' });
    await within(secao).findByText(TEXTO_DA_BIA);
    const itens = within(secao)
      .getAllByRole('listitem')
      .map((li) => li.textContent);
    expect(itens[0]).toContain('Bia');
    expect(itens[1]).toContain('Juliana');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('comentar manda o texto, acrescenta no fim, limpa o campo e soma no total', async () => {
    const novo = comentarioNaApi({
      id: 'c3',
      autora: { apelido: 'Juliana', area: null },
      texto: 'Parabéns!',
      meu: true,
    });
    const { servidor, artigo } = await abrir({ [COMENTAR]: responder(201, novo) });
    await userEvent.click(botaoDeComentarios(artigo));
    await screen.findByText(TEXTO_DA_BIA);
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }));
    expect(servidor.quantos(COMENTAR)).toBe(0);
    await userEvent.type(campo(), '  Parabéns!  ');
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }));
    await screen.findByText('Parabéns!');
    expect(servidor.pedidos.find((p) => p.rota === COMENTAR)?.corpo).toEqual({ texto: 'Parabéns!' });
    expect(campo().value).toBe('');
    expect(campo().maxLength).toBe(500);
    expect(botaoDeComentarios(artigo).getAttribute('aria-label')).toBe('3 comentários na publicação de Ana');
  });

  it('"Excluir meu comentário" só nos dela; excluir tira e baixa o total', async () => {
    const { artigo, servidor } = await abrir({ 'DELETE /v1/rede/comentarios/c2': responder(204) });
    await userEvent.click(botaoDeComentarios(artigo));
    await screen.findByText(TEXTO_DA_BIA);
    const excluir = screen.getAllByRole('button', { name: 'Excluir meu comentário' });
    expect(excluir).toHaveLength(1);
    const [meu] = excluir;
    if (!meu) throw new Error('sem botão de excluir');
    // Lixeira, sem texto: o nome acessível vem do rótulo.
    expect(meu.textContent).toBe('');
    expect(meu.querySelector('svg')).not.toBeNull();
    await userEvent.click(meu);
    await waitFor(() => expect(screen.queryByText(TEXTO_DA_JULIANA)).toBeNull());
    expect(servidor.quantos('DELETE /v1/rede/comentarios/c2')).toBe(1);
    expect(botaoDeComentarios(artigo).getAttribute('aria-label')).toBe('1 comentários na publicação de Ana');
  });

  it('comentário recusado (422): diz que o texto não foi aceito e mantém o rascunho', async () => {
    const { artigo } = await abrir({ [COMENTAR]: responder(422, { detail: [{ loc: ['body', 'texto'], msg: 'x', type: 'value_error' }] }) });
    await userEvent.click(botaoDeComentarios(artigo));
    await screen.findByText(TEXTO_DA_BIA);
    await userEvent.type(campo(), 'Que bom!');
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }));
    expect(await screen.findByText(/O comentário não foi aceito/)).toBeTruthy();
    expect(campo().value).toBe('Que bom!');
  });

  it('publicação cheia (422 de limite): diz que chegou ao limite', async () => {
    const detalhe = { loc: ['body', 'texto'], msg: 'x', type: 'limite_de_comentarios' };
    const { artigo } = await abrir({ [COMENTAR]: responder(422, { detail: [detalhe] }) });
    await userEvent.click(botaoDeComentarios(artigo));
    await screen.findByText(TEXTO_DA_BIA);
    await userEvent.type(campo(), 'Que bom!');
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }));
    expect(await screen.findByText('Esta publicação chegou ao limite de comentários.')).toBeTruthy();
  });

  it('publicação excluída por quem publicou (404 ao comentar): avisa e some do feed', async () => {
    const { artigo } = await abrir({ [COMENTAR]: responder(404, { detail: 'Publicação não encontrada' }) });
    await userEvent.click(botaoDeComentarios(artigo));
    await screen.findByText(TEXTO_DA_BIA);
    await userEvent.type(campo(), 'Que bom!');
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }));
    expect(await screen.findByText('Essa publicação foi excluída.')).toBeTruthy();
    expect(screen.queryByRole('article', { name: 'Ana' })).toBeNull();
  });

  it('excluir a própria publicação com os comentários abertos e um rascunho: some sem erro', async () => {
    const { servidor } = await abrir({
      'GET /v1/rede/publicacoes/p3/comentarios': responder(200, { comentarios: [] }),
      'DELETE /v1/rede/publicacoes/p3': responder(204),
    });
    const daJuliana = screen.getByRole('article', { name: 'Juliana' });
    await userEvent.click(within(daJuliana).getByRole('button', { name: /comentários na publicação de Juliana/ }));
    await userEvent.type(within(daJuliana).getByRole('textbox', { name: 'Escreva um comentário' }), 'rascunho');
    await userEvent.click(within(daJuliana).getByRole('button', { name: 'Excluir publicação' }));
    await userEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(screen.queryByRole('article', { name: 'Juliana' })).toBeNull());
    expect(screen.queryByRole('alert')).toBeNull();
    expect(servidor.quantos('DELETE /v1/rede/publicacoes/p3')).toBe(1);
  });
});
