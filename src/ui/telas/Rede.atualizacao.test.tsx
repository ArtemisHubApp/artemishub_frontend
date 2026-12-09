import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { montar } from '../../testes/montar';
import {
  comentarioNaApi,
  DA_ANA,
  DA_BIA,
  DA_JULIANA,
  FEED,
  pagina,
  publicacaoNaApi,
  ROTAS_DA_REDE,
} from '../../testes/rede';
import { adiado, conta, responder, servidorFalso, type RespostaFalsa } from '../../testes/servidorFalso';

// O intervalo de verdade é de 30 s; aqui basta ele ser menor que o prazo do `waitFor`.
vi.mock('../../aplicacao/rede/atualizacao', () => ({ INTERVALO_MS: 60, PAUSA_MINIMA_MS: 0 }));

const COMENTARIOS_DA_ANA = 'GET /v1/rede/publicacoes/p1/comentarios';
const COMENTAR = 'POST /v1/rede/publicacoes/p1/comentarios';
const CURTIR = 'PUT /v1/rede/publicacoes/p2/curtida';
const DA_CAROL = publicacaoNaApi({
  id: 'p4',
  autora: { apelido: 'Carol', area: 'Dados e IA' },
  texto: 'Primeira vez que apresento um modelo para a diretoria; o que ajudou foi ensaiar com uma colega.',
  imagem: null,
  criada_em: '2026-12-08T13:00:00Z',
  curtidas: 0,
  comentarios: 0,
});
const COMENTARIO_DA_BIA = comentarioNaApi();
const COMENTARIO_NOVO = comentarioNaApi({
  id: 'c9',
  autora: { apelido: 'Carol', area: 'Dados e IA' },
  texto: 'Também ensaiei em voz alta antes.',
});

async function abrir(rotas = {}) {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), ...ROTAS_DA_REDE, ...rotas });
  const tela = montar('/rede');
  await screen.findByRole('article', { name: 'Ana' });
  return { ...tela, servidor };
}

function visibilidade(estado: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => estado });
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

afterEach(() => {
  Reflect.deleteProperty(document, 'visibilityState');
});

describe('Rede Artemis: atualiza sozinha', () => {
  it('publicação nova de outra pessoa vira um aviso e o botão a põe no topo', async () => {
    const { servidor } = await abrir();
    servidor.rotas[FEED] = responder(200, pagina([DA_CAROL, DA_ANA, DA_BIA, DA_JULIANA]));
    const botao = await screen.findByRole('button', { name: 'Ver 1 nova publicação' });
    expect(screen.getAllByRole('article')).toHaveLength(3);
    await userEvent.click(botao);
    const artigos = screen.getAllByRole('article');
    expect(artigos).toHaveLength(4);
    expect(artigos[0]).toBe(screen.getByRole('article', { name: 'Carol' }));
    expect(screen.queryByRole('button', { name: /nova/ })).toBeNull();
  });

  it('curtidas e comentários de outras pessoas mudam sem aviso', async () => {
    const { servidor } = await abrir();
    servidor.rotas[FEED] = responder(
      200,
      pagina([publicacaoNaApi({ curtidas: 20, comentarios: 5 }), DA_BIA, DA_JULIANA]),
    );
    await screen.findByRole('button', { name: '5 comentários na publicação de Ana' });
    expect(screen.getByRole('button', { name: /Curtir a publicação de Ana, 20 curtidas/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /nova/ })).toBeNull();
  });

  it('curtida dela ainda sem resposta não é desfeita pela atualização', async () => {
    const lenta = adiado<RespostaFalsa>();
    const { servidor } = await abrir({ [CURTIR]: () => lenta.promessa });
    await userEvent.click(screen.getByRole('button', { name: /Curtir a publicação de Bia, 5 curtidas/ }));
    await screen.findByRole('button', { name: /Descurtir a publicação de Bia, 6 curtidas/ });
    const antes = servidor.quantos(FEED);
    await waitFor(() => expect(servidor.quantos(FEED)).toBeGreaterThan(antes));
    expect(screen.getByRole('button', { name: /Descurtir a publicação de Bia, 6 curtidas/ })).toBeTruthy();
    lenta.resolver({ status: 200, corpo: { curtidas: 6, curtida: true } });
    await screen.findByRole('button', { name: /Descurtir a publicação de Bia, 6 curtidas/ });
  });

  it('com a aba escondida não pede nada; ao voltar a ficar visível, pede', async () => {
    const { servidor } = await abrir();
    visibilidade('hidden');
    await esperar(30);
    const parado = servidor.quantos(FEED);
    await esperar(250);
    expect(servidor.quantos(FEED)).toBe(parado);
    visibilidade('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    await waitFor(() => expect(servidor.quantos(FEED)).toBeGreaterThan(parado));
  });

  it('falha na atualização não troca a lista por erro', async () => {
    const { servidor } = await abrir();
    const antes = servidor.quantos(FEED);
    servidor.rotas[FEED] = () => 'sem-rede';
    await waitFor(() => expect(servidor.quantos(FEED)).toBeGreaterThan(antes + 1));
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByText('Não deu para carregar a Rede.')).toBeNull();
  });

  it('comentário de outra pessoa entra na lista aberta e o rascunho fica', async () => {
    const { servidor } = await abrir({ [COMENTARIOS_DA_ANA]: responder(200, { comentarios: [COMENTARIO_DA_BIA] }) });
    await userEvent.click(screen.getByRole('button', { name: /comentários na publicação de Ana/ }));
    await screen.findByText(COMENTARIO_DA_BIA.texto);
    await userEvent.type(screen.getByRole('textbox', { name: 'Escreva um comentário' }), 'Rascunho meu');
    servidor.rotas[COMENTARIOS_DA_ANA] = responder(200, { comentarios: [COMENTARIO_DA_BIA, COMENTARIO_NOVO] });
    await screen.findByText(COMENTARIO_NOVO.texto);
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Escreva um comentário' }).value).toBe(
      'Rascunho meu',
    );
  });

  it('leitura que volta depois de ela comentar não apaga o comentário dela', async () => {
    const meu = comentarioNaApi({ id: 'c8', texto: 'Obrigada!', meu: true });
    const { servidor } = await abrir({
      [COMENTARIOS_DA_ANA]: responder(200, { comentarios: [COMENTARIO_DA_BIA] }),
      [COMENTAR]: responder(201, meu),
    });
    await userEvent.click(screen.getByRole('button', { name: /comentários na publicação de Ana/ }));
    await screen.findByText(COMENTARIO_DA_BIA.texto);
    const lenta = adiado<RespostaFalsa>();
    const antes = servidor.quantos(COMENTARIOS_DA_ANA);
    servidor.rotas[COMENTARIOS_DA_ANA] = () => lenta.promessa;
    await waitFor(() => expect(servidor.quantos(COMENTARIOS_DA_ANA)).toBeGreaterThan(antes));
    await userEvent.type(screen.getByRole('textbox', { name: 'Escreva um comentário' }), 'Obrigada!');
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }));
    await screen.findByText('Obrigada!');
    // O servidor de verdade já devolve o dela nas próximas leituras; só a que estava no ar é mais velha.
    servidor.rotas[COMENTARIOS_DA_ANA] = responder(200, { comentarios: [COMENTARIO_DA_BIA, meu] });
    lenta.resolver({ status: 200, corpo: { comentarios: [COMENTARIO_DA_BIA] } });
    await esperar(20);
    expect(screen.getByText('Obrigada!')).toBeTruthy();
  });
});
