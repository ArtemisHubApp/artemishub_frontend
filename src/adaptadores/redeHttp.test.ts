import { describe, expect, it } from 'vitest';
import { ImagemRecusada } from '../aplicacao/erros';
import { DA_ANA, FEED, PUBLICAR, comentarioNaApi, pagina } from '../testes/rede';
import { responder, servidorFalso } from '../testes/servidorFalso';
import { criarRedeHttp } from './redeHttp';

const png = () => new File(['png'], 'foto.png', { type: 'image/png' });

describe('Rede por HTTP', () => {
  it('lista e traduz a publicação, com a imagem pelo prefixo da API', async () => {
    servidorFalso({ [FEED]: responder(200, pagina([DA_ANA], 'abc')) });
    const { publicacoes, proximo } = await criarRedeHttp().listar({
      tipo: 'todos',
    });
    expect(proximo).toBe('abc');
    expect(publicacoes[0]).toMatchObject({
      id: 'p1',
      autora: { apelido: 'Ana', area: 'Dados e IA' },
      tema: 'carreira',
      imagem: { url: '/api/v1/rede/imagens/p1' },
      curtidas: 12,
    });
    expect(publicacoes[0]?.criadaEm).toEqual(new Date('2026-12-04T13:00:00Z'));
  });

  it('filtros e cursor na consulta', async () => {
    const servidor = servidorFalso({
      'GET /v1/rede/publicacoes?tema=trocas': responder(200, pagina([])),
      'GET /v1/rede/publicacoes?salvas=true&cursor=abc': responder(200, pagina([])),
    });
    await criarRedeHttp().listar({ tipo: 'tema', tema: 'trocas' });
    await criarRedeHttp().listar({ tipo: 'salvas' }, 'abc');
    expect(servidor.quantos('GET /v1/rede/publicacoes?tema=trocas')).toBe(1);
    expect(servidor.quantos('GET /v1/rede/publicacoes?salvas=true&cursor=abc')).toBe(1);
  });

  it('a busca vai junto com o tema', async () => {
    const servidor = servidorFalso({
      'GET /v1/rede/publicacoes?tema=trocas&busca=est%C3%A1gio': responder(200, pagina([])),
    });
    await criarRedeHttp().listar({ tipo: 'tema', tema: 'trocas', busca: 'estágio' });
    expect(servidor.quantos('GET /v1/rede/publicacoes?tema=trocas&busca=est%C3%A1gio')).toBe(1);
  });

  it('publicar com imagem manda os quatro campos em multipart', async () => {
    const servidor = servidorFalso({ [PUBLICAR]: responder(201, DA_ANA) });
    const imagem = png();
    await criarRedeHttp().publicar({
      texto: 'oi',
      tema: 'trocas',
      imagem,
      descricao: 'um gráfico',
    });
    const corpo = servidor.pedidos.at(-1)?.corpo as FormData;
    expect(corpo.get('texto')).toBe('oi');
    expect(corpo.get('tema')).toBe('trocas');
    expect(corpo.get('imagem')).toBe(imagem);
    expect(corpo.get('descricao_da_imagem')).toBe('um gráfico');
  });

  it('sem imagem, não manda imagem nem descrição', async () => {
    const servidor = servidorFalso({ [PUBLICAR]: responder(201, DA_ANA) });
    await criarRedeHttp().publicar({
      texto: 'oi',
      tema: 'trocas',
      imagem: null,
      descricao: 'sobrou',
    });
    const corpo = servidor.pedidos.at(-1)?.corpo as FormData;
    expect(corpo.has('imagem')).toBe(false);
    expect(corpo.has('descricao_da_imagem')).toBe(false);
  });

  it('com imagem e descrição vazia, não manda a descrição', async () => {
    const servidor = servidorFalso({ [PUBLICAR]: responder(201, DA_ANA) });
    await criarRedeHttp().publicar({
      texto: 'oi',
      tema: 'trocas',
      imagem: png(),
      descricao: '  ',
    });
    expect((servidor.pedidos.at(-1)?.corpo as FormData).has('descricao_da_imagem')).toBe(false);
  });

  it('422 da imagem vira ImagemRecusada com o motivo', async () => {
    const detalhe = {
      loc: ['body', 'imagem'],
      msg: 'imagem: tamanho',
      type: 'imagem_tamanho',
    };
    servidorFalso({ [PUBLICAR]: responder(422, { detail: [detalhe] }) });
    const pedido = criarRedeHttp().publicar({
      texto: 'oi',
      tema: 'trocas',
      imagem: png(),
      descricao: '',
    });
    await expect(pedido).rejects.toEqual(new ImagemRecusada('tamanho'));
  });

  it('curtir, salvar e comentar', async () => {
    const servidor = servidorFalso({
      'PUT /v1/rede/publicacoes/p1/curtida': responder(200, {
        curtidas: 13,
        curtida: true,
      }),
      'DELETE /v1/rede/publicacoes/p1/salva': responder(200, { salva: false }),
      'GET /v1/rede/publicacoes/p1/comentarios': responder(200, {
        comentarios: [comentarioNaApi()],
      }),
      'POST /v1/rede/publicacoes/p1/comentarios': responder(201, comentarioNaApi({ meu: true })),
    });
    const rede = criarRedeHttp();
    expect(await rede.curtir('p1', true)).toEqual({
      curtidas: 13,
      curtida: true,
    });
    expect(await rede.salvar('p1', false)).toBe(false);
    expect((await rede.comentarios('p1'))[0]?.autora.apelido).toBe('Bia');
    expect((await rede.comentar('p1', 'Parabéns')).meu).toBe(true);
    expect(servidor.pedidos.at(-1)?.corpo).toEqual({ texto: 'Parabéns' });
  });
});
