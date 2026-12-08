import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { montar } from '../../testes/montar';
import { CHEIO, naApi } from '../../testes/perfil';
import { DA_ANA, DA_BIA, PUBLICAR, pagina, publicacaoNaApi, ROTAS_DA_REDE } from '../../testes/rede';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

const NOVA = publicacaoNaApi({
  id: 'n1',
  autora: { apelido: 'Juliana', area: 'Dados e IA' },
  tema: 'trocas',
  texto: 'Meu primeiro dashboard',
  imagem: { url: '/v1/rede/imagens/n1', descricao: null },
  curtidas: 0,
  comentarios: 0,
  minha: true,
});

beforeEach(() => {
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:previa'), revokeObjectURL: vi.fn() }));
});

async function abrirCriacao(rotas = {}, perfil = naApi(CHEIO), caminho = '/rede') {
  const servidor = servidorFalso({
    'GET /v1/conta': conta(),
    'GET /v1/perfil': responder(200, perfil),
    ...ROTAS_DA_REDE,
    ...rotas,
  });
  const tela = montar(caminho);
  await screen.findByRole('article', { name: 'Ana' });
  await userEvent.click(screen.getByRole('button', { name: 'Criar publicação' }));
  const formulario = screen.getByRole('form', { name: 'Nova publicação' });
  return { ...tela, servidor, formulario };
}

const campoDeTexto = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'O que você quer compartilhar?' });
const anexar = (arquivo: File) =>
  fireEvent.change(screen.getByLabelText('Adicionar imagem'), { target: { files: [arquivo] } });
const png = (tamanho = 10) => new File([new Uint8Array(tamanho)], 'dashboard.png', { type: 'image/png' });

describe('Rede Artemis: nova publicação', () => {
  it('abre com o foco no texto; Cancelar fecha e devolve o foco ao botão', async () => {
    await abrirCriacao();
    expect(document.activeElement).toBe(campoDeTexto());
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('form', { name: 'Nova publicação' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Criar publicação' }));
  });

  it('abre com o tema do filtro já marcado', async () => {
    await abrirCriacao(
      { 'GET /v1/rede/publicacoes?tema=carreira': responder(200, pagina([DA_ANA])) },
      naApi(CHEIO),
      '/rede?tema=carreira',
    );
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Carreira' }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Trocas' }).checked).toBe(false);
  });

  it('sem filtro de tema, nenhum tema vem marcado', async () => {
    await abrirCriacao();
    expect(screen.getAllByRole<HTMLInputElement>('radio').some((r) => r.checked)).toBe(false);
  });

  it('Esc e o fundo fecham na hora se nada foi escrito; com texto, perguntam antes de descartar', async () => {
    await abrirCriacao();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('form', { name: 'Nova publicação' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Criar publicação' }));
    await userEvent.type(campoDeTexto(), 'Rascunho');
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('alertdialog', { name: 'Descartar publicação' })).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Continuar escrevendo' }));
    expect(campoDeTexto().value).toBe('Rascunho');

    const fundo = document.querySelector<HTMLElement>('[aria-hidden="true"].fixed');
    if (!fundo) throw new Error('fundo do modal não encontrado');
    await userEvent.click(fundo);
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(screen.queryByRole('form', { name: 'Nova publicação' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Criar publicação' }));
  });

  it('Publicar diz o que falta e não envia', async () => {
    const { servidor } = await abrirCriacao();
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    expect(screen.getByText('Escreva o texto e escolha um tema.')).toBeTruthy();
    await userEvent.type(campoDeTexto(), 'Oi');
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    expect(screen.getByText('Escolha um tema.')).toBeTruthy();
    expect(servidor.quantos(PUBLICAR)).toBe(0);
  });

  it('conta os caracteres e não passa de 1000', async () => {
    await abrirCriacao();
    expect(screen.getByText('0 de 1000 caracteres')).toBeTruthy();
    await userEvent.type(campoDeTexto(), 'Oi!');
    expect(screen.getByText('3 de 1000 caracteres')).toBeTruthy();
    expect(campoDeTexto().maxLength).toBe(1000);
  });

  it('o aviso cita o apelido e a área; sem área, só o apelido', async () => {
    const { formulario } = await abrirCriacao();
    expect(formulario.textContent).toContain('Outras usuárias vão ver seu apelido (Juliana) e sua área (Dados e IA).');
  });

  it('sem área no perfil, o aviso cita só o apelido', async () => {
    const { formulario } = await abrirCriacao({}, naApi({ ...CHEIO, areas: ['descobrindo'] }));
    expect(formulario.textContent).toContain('Outras usuárias vão ver seu apelido (Juliana). Não cite');
  });

  it('anexa a imagem com prévia, nome, Remover e descrição opcional', async () => {
    const { container } = await abrirCriacao();
    anexar(png());
    expect(screen.getByText('dashboard.png')).toBeTruthy();
    expect(screen.getByRole('textbox', { name: /Descreva a imagem/ })).toBeTruthy();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Remover imagem' }));
    expect(screen.queryByText('dashboard.png')).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:previa');
  });

  it.each([
    [new File(['gif'], 'a.gif', { type: 'image/gif' }), 'Use PNG, JPG ou WebP.'],
    [png(5 * 1024 * 1024 + 1), 'A imagem passa de 5 MB.'],
  ])('recusa %s antes de enviar', async (arquivo, aviso) => {
    await abrirCriacao();
    anexar(arquivo);
    expect(screen.getByText(aviso)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Remover imagem' })).toBeNull();
  });

  it('publica com imagem e sem descrição; a nova aparece no topo do tema', async () => {
    const { servidor } = await abrirCriacao({
      [PUBLICAR]: responder(201, NOVA),
      'GET /v1/rede/publicacoes?tema=trocas': responder(200, pagina([NOVA, DA_BIA])),
    });
    await userEvent.type(campoDeTexto(), 'Meu primeiro dashboard');
    await userEvent.click(screen.getByRole('radio', { name: 'Trocas' }));
    anexar(png());
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    await waitFor(() => expect(screen.queryByRole('form', { name: 'Nova publicação' })).toBeNull());
    const corpo = servidor.pedidos.find((p) => p.rota === PUBLICAR)?.corpo as FormData;
    expect(corpo.get('tema')).toBe('trocas');
    expect(corpo.has('imagem')).toBe(true);
    expect(corpo.has('descricao_da_imagem')).toBe(false);
    const grupo = screen.getByRole('group', { name: 'Filtrar por tema' });
    await waitFor(() =>
      expect(within(grupo).getByRole('button', { name: 'Trocas' }).getAttribute('aria-pressed')).toBe('true'),
    );
    const [primeira] = await screen.findAllByRole('article');
    expect(primeira?.getAttribute('aria-labelledby')).toBe('autora-n1');
    expect(screen.getByRole('img', { name: 'Imagem enviada por Juliana' })).toBeTruthy();
  });

  it('o backend recusando a imagem mantém o formulário preenchido, com o motivo', async () => {
    const detalhe = { loc: ['body', 'imagem'], msg: 'imagem: formato', type: 'imagem_formato' };
    await abrirCriacao({ [PUBLICAR]: responder(422, { detail: [detalhe] }) });
    await userEvent.type(campoDeTexto(), 'Meu primeiro dashboard');
    await userEvent.click(screen.getByRole('radio', { name: 'Carreira' }));
    anexar(png());
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    expect(await screen.findByText('Use PNG, JPG ou WebP.')).toBeTruthy();
    expect(campoDeTexto().value).toBe('Meu primeiro dashboard');
    expect(screen.getByText('dashboard.png')).toBeTruthy();
  });

  it('texto recusado pelo backend (422 sem imagem): avisa do texto, não pede só para tentar de novo', async () => {
    const detalhe = { loc: ['body', 'texto'], msg: 'texto: vazio', type: 'value_error' };
    await abrirCriacao({ [PUBLICAR]: responder(422, { detail: [detalhe] }) });
    await userEvent.type(campoDeTexto(), 'Meu primeiro dashboard');
    await userEvent.click(screen.getByRole('radio', { name: 'Carreira' }));
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    expect(await screen.findByText(/O texto não foi aceito/)).toBeTruthy();
    expect(campoDeTexto().value).toBe('Meu primeiro dashboard');
  });

  it('axe sem violações com o formulário aberto', async () => {
    const { container } = await abrirCriacao();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
