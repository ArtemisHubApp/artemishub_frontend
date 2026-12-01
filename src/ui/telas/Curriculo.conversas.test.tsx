import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { abrirOraculo, ABRIR, caminhoDa, campo, CONVERSA, detalhe, OUTRA, pergunta, PERGUNTAR, respondida, respostaDaArtemis } from '../../testes/conversas';
import { AJUSTAR, ajustada, clicar, ENVIO_OK, enviarArquivo, GUARDADO, painel, VER } from '../../testes/curriculo';
import { conta, responder, semSessao } from '../../testes/servidorFalso';

const ENDERECO = `/oraculo/${CONVERSA.id}`;
const LIGADO = 'Currículo ligado: vai junto com suas perguntas.';
const NA_NOVA = 'Seu currículo guardado vai junto com a primeira pergunta.';
const DESLIGADO = 'Currículo desligado nesta conversa.';
const SEM_CONFIRMAR = 'Não deu para confirmar que o currículo foi desligado. Sem isso, a pergunta não é enviada.';
const SEGURADA =
  'Sua pergunta não foi enviada: você tem um currículo guardado e ele iria junto. Envie de novo para mandar com ele, ou desligue antes.';
const CRIAR = 'POST /v1/conversas';
const LIGADA = { ...CONVERSA, usa_curriculo: true };

const perguntar = () => respondida('oi', 'olá');
type Servidor = Awaited<ReturnType<typeof abrirOraculo>>['servidor'];

/** Como o backend: a pergunta respondida passa a estar no histórico, com o currículo como ficou. */
const gravando = (servidor: Servidor, conversa: typeof CONVERSA) => () => {
  servidor.rotas[ABRIR] = detalhe([pergunta('oi'), respostaDaArtemis('olá')], conversa);
  return perguntar();
};
/** Há currículo guardado: a conversa nova nasce ligada. */
const comCurriculo = {
  [VER]: responder(200, GUARDADO),
  [CRIAR]: responder(201, LIGADA),
  [ABRIR]: detalhe([], LIGADA),
  [AJUSTAR]: ajustada(false),
  [PERGUNTAR]: perguntar,
};
const rotas = (servidor: Awaited<ReturnType<typeof abrirOraculo>>['servidor']) =>
  servidor.pedidos.map((p) => p.rota).filter((rota) => [CRIAR, AJUSTAR, PERGUNTAR].includes(rota));

describe('Currículo ligado numa conversa guardada', () => {
  it('mostra o aviso junto do campo; Desligar manda PATCH false e a pergunta segue', async () => {
    const { servidor, container } = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe([], LIGADA), [AJUSTAR]: ajustada(false), [PERGUNTAR]: perguntar });
    expect(await screen.findByText(LIGADO)).toBeTruthy();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    await clicar('Desligar o currículo nesta conversa');
    expect(await screen.findByText(DESLIGADO)).toBeTruthy();
    expect(screen.queryByText(LIGADO)).toBeNull();
    expect(document.activeElement).toBe(campo());
    expect(servidor.pedidos.find((p) => p.rota === AJUSTAR)?.corpo).toEqual({ usa_curriculo: false });
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect(rotas(servidor)).toEqual([AJUSTAR, PERGUNTAR]);
  });

  it('desligada, não mostra aviso nem muda o envio', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [PERGUNTAR]: perguntar });
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect(screen.queryByText(/urrículo/, { selector: 'p' })).toBeNull();
    expect(rotas(servidor)).toEqual([PERGUNTAR]);
    // Um pedido pequeno antes de perguntar: outra aba pode ter ligado o currículo.
    expect(servidor.quantos(VER)).toBe(1);
  });

  it('se o desligar falha, a pergunta não sai; confirmado o desligar, sai', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe([], LIGADA), [AJUSTAR]: () => 'sem-rede', [PERGUNTAR]: perguntar });
    await screen.findByText(LIGADO);
    await clicar('Desligar o currículo nesta conversa');
    expect(await screen.findByText(SEM_CONFIRMAR)).toBeTruthy();
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText(/^Sua pergunta não foi enviada\./)).toBeTruthy();
    expect(campo().value).toBe('oi');
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
    servidor.rotas[AJUSTAR] = ajustada(false);
    await userEvent.type(campo(), '{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect(rotas(servidor)).toEqual([AJUSTAR, AJUSTAR, AJUSTAR, PERGUNTAR]);
  });

  it('"Tentar desligar de novo" resolve o aviso', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe([], LIGADA), [AJUSTAR]: responder(503) });
    await screen.findByText(LIGADO);
    await clicar('Desligar o currículo nesta conversa');
    await screen.findByText(SEM_CONFIRMAR);
    servidor.rotas[AJUSTAR] = ajustada(false);
    await clicar('Tentar desligar de novo');
    expect(await screen.findByText(DESLIGADO)).toBeTruthy();
  });

  it('com outra conta no cookie, não desliga', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe([], LIGADA), [AJUSTAR]: ajustada(false) });
    await screen.findByText(LIGADO);
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    await clicar('Desligar o currículo nesta conversa');
    expect(await screen.findByText(/A conta aberta neste navegador mudou/)).toBeTruthy();
    expect(servidor.quantos(AJUSTAR)).toBe(0);
  });

  it('o envio pelo clipe numa conversa antiga mostra o aviso', async () => {
    await abrirOraculo(ENDERECO, ENVIO_OK);
    await waitFor(() => expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Anexar currículo' }).disabled).toBe(false));
    expect(screen.queryByText(LIGADO)).toBeNull();
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    expect(await screen.findByText(LIGADO)).toBeTruthy();
  });
});

describe('Currículo guardado e conversa nova', () => {
  it('avisa antes do primeiro envio, sem mostrar o texto; enviada, a conversa segue ligada', async () => {
    const { servidor, container } = await abrirOraculo('/oraculo', comCurriculo);
    servidor.rotas[PERGUNTAR] = gravando(servidor, LIGADA);
    expect(await screen.findByText(NA_NOVA)).toBeTruthy();
    expect(container.textContent).not.toContain('Empresa Fictícia');
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect(await screen.findByText(LIGADO)).toBeTruthy();
    expect(rotas(servidor)).toEqual([CRIAR, PERGUNTAR]);
  });

  it('desligado antes de enviar: cria, desliga e só então pergunta', async () => {
    const { servidor } = await abrirOraculo('/oraculo', comCurriculo);
    await screen.findByText(NA_NOVA);
    await clicar('Desligar o currículo nesta conversa');
    expect(screen.getByText(DESLIGADO)).toBeTruthy();
    expect(rotas(servidor)).toEqual([]);
    servidor.rotas[PERGUNTAR] = gravando(servidor, CONVERSA);
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect(rotas(servidor)).toEqual([CRIAR, AJUSTAR, PERGUNTAR]);
    expect(servidor.pedidos.find((p) => p.rota === AJUSTAR)?.corpo).toEqual({ usa_curriculo: false });
    expect(screen.queryByText(LIGADO)).toBeNull();
  });

  it('desligado, se o PATCH falha a pergunta não é enviada', async () => {
    const { servidor } = await abrirOraculo('/oraculo', { ...comCurriculo, [AJUSTAR]: () => 'sem-rede' });
    await screen.findByText(NA_NOVA);
    await clicar('Desligar o currículo nesta conversa');
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText(SEM_CONFIRMAR)).toBeTruthy();
    expect(screen.getByText(/^Sua pergunta não foi enviada\./)).toBeTruthy();
    await waitFor(() => expect(campo().value).toBe('oi'));
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
  });

  it('o desligar sobrevive à sessão vencida', async () => {
    const { servidor } = await abrirOraculo('/oraculo', { ...comCurriculo, [CRIAR]: semSessao });
    await screen.findByText(NA_NOVA);
    await clicar('Desligar o currículo nesta conversa');
    await userEvent.type(campo(), 'oi{Enter}');
    await screen.findByText('Sua sessão terminou. Entre de novo.');
    servidor.rotas['POST /v1/auth/login'] = responder(200, {});
    await userEvent.type(screen.getByLabelText('E-mail'), 'juliana@example.com');
    await userEvent.type(screen.getByLabelText('Senha'), 'senha-segura');
    await clicar('Entrar');
    expect(await screen.findByText(DESLIGADO)).toBeTruthy();
    expect(screen.queryByText(NA_NOVA)).toBeNull();
  });

  it.each([
    ['a consulta falhou', () => 'sem-rede' as const],
    ['o currículo foi guardado depois, em outra aba', responder(404, { detail: 'x' })],
  ])('sem ter avisado (%s), segura a pergunta uma vez', async (_, consulta) => {
    const { servidor } = await abrirOraculo('/oraculo', { ...comCurriculo, [VER]: consulta });
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText(SEGURADA)).toBeTruthy();
    expect(screen.getByText(LIGADO)).toBeTruthy();
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
    await waitFor(() => expect(campo().value).toBe('oi'));
    await userEvent.type(campo(), '{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect(servidor.quantos(CRIAR)).toBe(1);
  });

  it('sem currículo, não há aviso e a pergunta sai direto', async () => {
    const { servidor } = await abrirOraculo('/oraculo');
    servidor.rotas[PERGUNTAR] = gravando(servidor, CONVERSA);
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Desligar o currículo nesta conversa' })).toBeNull();
    expect(servidor.quantos(`PATCH ${caminhoDa()}`)).toBe(0);
  });
});
