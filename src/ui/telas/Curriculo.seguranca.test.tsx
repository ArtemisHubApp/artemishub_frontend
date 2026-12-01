import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  abrirOraculo, ABRIR, caminhoDa, campo, CONVERSA, detalhe, pergunta, PERGUNTAR, respondida, respostaDaArtemis,
} from '../../testes/conversas';
import {
  AJUSTAR, ajustada, clicar, ENVIO_OK, enviarArquivo, GUARDADO, LEITURA, LER, painel, SALVAR, VER,
} from '../../testes/curriculo';
import { adiado, responder } from '../../testes/servidorFalso';

const ENDERECO = `/oraculo/${CONVERSA.id}`;
const LIGADA = { ...CONVERSA, usa_curriculo: true };
const TALVEZ = 'O currículo pode estar ligado nesta conversa.';
const LIGADO = 'Currículo ligado: vai junto com suas perguntas.';
const DESLIGADO = 'Currículo desligado nesta conversa.';
const SEGURADA =
  'Sua pergunta não foi enviada: você tem um currículo guardado e ele iria junto. Envie de novo para mandar com ele, ou desligue antes.';
const NAO_ENVIADA = /^Sua pergunta não foi enviada\./;
const CONFIRMAR = 'Descartar o texto lido? O que você corrigiu será perdido.';

const perguntar = () => respondida('oi', 'olá');
const clipeLivre = () =>
  waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Anexar currículo' }).disabled).toBe(false));
const textoDoCurriculo = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Texto do currículo' });

/** Desliga e, depois, envia outro currículo com a resposta do PATCH true perdida. */
async function ligarSemResposta() {
  const aberta = await abrirOraculo(ENDERECO, { ...ENVIO_OK, [ABRIR]: detalhe([], LIGADA), [AJUSTAR]: ajustada(false) });
  await screen.findByText(LIGADO);
  await clicar('Desligar o currículo nesta conversa');
  await screen.findByText(DESLIGADO);
  aberta.servidor.rotas[AJUSTAR] = () => 'sem-rede';
  aberta.servidor.rotas[PERGUNTAR] = perguntar;
  await clipeLivre();
  await enviarArquivo();
  await painel();
  await clicar('Guardar currículo');
  await screen.findByRole('button', { name: 'Tentar ligar de novo' });
  return aberta;
}

describe('A1: ligar sem desfecho', () => {
  it('não diz "desligado": avisa que pode estar ligado, com Desligar', async () => {
    const { servidor } = await ligarSemResposta();
    expect(screen.getByText(TALVEZ)).toBeTruthy();
    expect(screen.queryByText(DESLIGADO)).toBeNull();
    servidor.rotas[AJUSTAR] = ajustada(false);
    await clicar('Desligar o currículo nesta conversa');
    expect(await screen.findByText(DESLIGADO)).toBeTruthy();
  });

  it('a pergunta só sai depois de reler a conversa; ligada, é segurada uma vez', async () => {
    const { servidor } = await ligarSemResposta();
    servidor.rotas[ABRIR] = () => 'sem-rede';
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText(NAO_ENVIADA)).toBeTruthy();
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
    servidor.rotas[ABRIR] = detalhe([], LIGADA);
    await userEvent.type(campo(), '{Enter}');
    expect(await screen.findByText(SEGURADA)).toBeTruthy();
    expect(screen.getByText(LIGADO)).toBeTruthy();
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
  });

  it('relida desligada, a pergunta sai', async () => {
    const { servidor } = await ligarSemResposta();
    servidor.rotas[ABRIR] = detalhe();
    await userEvent.type(campo(), 'oi{Enter}');
    await waitFor(() => expect(servidor.quantos(PERGUNTAR)).toBe(1));
  });

  it.each([409, 404])('com %i o desfecho é sabido: não fica a dúvida', async (status) => {
    await abrirOraculo(ENDERECO, { ...ENVIO_OK, [AJUSTAR]: responder(status, { detail: 'x' }) });
    await clipeLivre();
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    await screen.findByRole('alert');
    expect(screen.queryByText(TALVEZ)).toBeNull();
  });
});

describe('M1: conversa ligada em outra aba ou aparelho', () => {
  it('com currículo guardado, relê antes de perguntar e segura uma vez', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [PERGUNTAR]: perguntar, [VER]: responder(200, GUARDADO) });
    servidor.rotas[ABRIR] = detalhe([], LIGADA);
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText(SEGURADA)).toBeTruthy();
    expect(screen.getByText(LIGADO)).toBeTruthy();
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
    await waitFor(() => expect(campo().value).toBe('oi'));
    servidor.rotas[PERGUNTAR] = () => {
      servidor.rotas[ABRIR] = detalhe([pergunta('oi'), respostaDaArtemis('olá')], LIGADA);
      return respondida('oi', 'olá');
    };
    await userEvent.type(campo(), '{Enter}');
    await waitFor(() => expect(servidor.quantos(PERGUNTAR)).toBe(1));
  });

  it.each([
    ['saber se há currículo', VER],
    ['reler a conversa', `GET ${caminhoDa()}`],
  ])('sem conseguir %s, não envia', async (_, rota) => {
    const { servidor } = await abrirOraculo(ENDERECO, { [PERGUNTAR]: perguntar, [VER]: responder(200, GUARDADO) });
    servidor.rotas[rota] = () => 'sem-rede';
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText(NAO_ENVIADA)).toBeTruthy();
    expect(campo().value).toBe('oi');
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
  });

  it('sem currículo, só um pedido a mais, sem reler a conversa', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [PERGUNTAR]: perguntar });
    const leituras = servidor.quantos(ABRIR);
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect([servidor.quantos(VER), servidor.quantos(ABRIR)]).toEqual([1, leituras]);
  });
});

describe('B1: o envio não passa para outra conversa', () => {
  it('depois de uma conversa nascer, começar outro envio na nova e voltar a ela o descarta', async () => {
    const lenta = adiado();
    const { servidor, ir } = await abrirOraculo('/oraculo', { [PERGUNTAR]: perguntar, [LER]: () => lenta.promessa, [SALVAR]: responder(200, GUARDADO) });
    await userEvent.type(campo(), 'oi{Enter}');
    await waitFor(() => expect(servidor.quantos(PERGUNTAR)).toBe(1));
    await act(async () => ir('/oraculo'));
    await clipeLivre();
    await enviarArquivo();
    await waitFor(() => expect(servidor.quantos(LER)).toBe(1));
    await act(async () => ir(ENDERECO));
    await act(async () => lenta.resolver({ status: 200, corpo: LEITURA }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText(/Lendo seu currículo/)).toBeNull();
  });
});

describe('B2: o navegador não descarta a conferência sozinho', () => {
  async function conferindo() {
    await abrirOraculo(ENDERECO, ENVIO_OK);
    await clipeLivre();
    await enviarArquivo();
    const dialogo = (await painel()) as HTMLDialogElement;
    await userEvent.type(textoDoCurriculo(), ' corrigido');
    return dialogo;
  }

  it.each<[string, (dialogo: HTMLDialogElement) => void]>([
    ['Esc', (dialogo) => dialogo.dispatchEvent(new Event('cancel', { cancelable: true }))],
    ['fechado pelo navegador, repetidas vezes', (dialogo) => (dialogo.close(), dialogo.close())],
  ])('%s pede confirmação e mantém o texto', async (_, sair) => {
    const dialogo = await conferindo();
    await act(async () => sair(dialogo));
    expect(dialogo.open).toBe(true);
    expect(screen.getByText(CONFIRMAR)).toBeTruthy();
    expect(textoDoCurriculo().value).toMatch(/ corrigido$/);
    await clicar('Continuar conferindo');
    expect(screen.queryByText(CONFIRMAR)).toBeNull();
  });

  it('confirmado, descarta', async () => {
    const dialogo = await conferindo();
    await act(async () => dialogo.close());
    await clicar('Descartar texto');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('B6: o primeiro aviso é anunciado', () => {
  it('a região do indicador já existe antes de haver o que dizer', async () => {
    await abrirOraculo(ENDERECO, ENVIO_OK);
    const regiao = screen.getByTestId('indicador-do-curriculo');
    expect(regiao.textContent).toBe('');
    await clipeLivre();
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    await waitFor(() => expect(regiao.textContent).toBe(LIGADO));
    expect(regiao.getAttribute('role')).toBe('status');
  });
});
