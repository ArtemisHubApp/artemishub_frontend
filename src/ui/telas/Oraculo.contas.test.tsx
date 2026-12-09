import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  abrirOraculo, ABRIR, botaoEnviar, caminhoDa, campo, CONVERSA, detalhe, ESPERA, mensagens, OUTRA, pagina, pergunta, PERGUNTAR,
  respondida, respostaDaArtemis, SEGUNDA,
} from '../../testes/conversas';
import { abrirFormularioDeEntrar } from '../../testes/entrada';
import { definirLargura } from '../../testes/largura';
import { adiado, conta, nuncaResponde, responder, semSessao, USUARIA } from '../../testes/servidorFalso';

const ENDERECO = `/oraculo/${CONVERSA.id}`;
const TROCADA = /A conta aberta neste navegador mudou/;
const MUDOU = 'A conta aberta neste navegador mudou, provavelmente em outra aba.';
const NADA_GRAVADO = `${MUDOU} Nada foi gravado. Esta é a conta de agora.`;
const TALVEZ_GRAVADA = `${MUDOU} Sua última pergunta pode ter sido gravada na conta anterior. Esta é a conta de agora.`;

async function entrarComo(servidor: Awaited<ReturnType<typeof abrirOraculo>>['servidor'], quem: typeof USUARIA) {
  servidor.rotas['POST /v1/auth/login'] = () => {
    servidor.rotas['GET /v1/conta'] = conta(quem);
    return { status: 200, corpo: {} };
  };
  await abrirFormularioDeEntrar();
  await userEvent.type(screen.getByLabelText('E-mail'), quem.email);
  await userEvent.type(screen.getByLabelText('Senha'), 'senha-segura');
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
}

async function vencerNoEnvio() {
  const aberta = await abrirOraculo(ENDERECO, { [PERGUNTAR]: semSessao });
  await waitFor(() => expect(botaoEnviar()).toBeTruthy());
  await userEvent.type(campo(), 'texto guardado{Enter}');
  expect(await screen.findByText('Sua sessão terminou. Entre de novo.')).toBeTruthy();
  expect(document.body.textContent).not.toContain('texto guardado');
  return aberta;
}

describe('Oráculo: sessão e várias abas', () => {
  it('sessão vence com texto digitado: o texto volta para a mesma conta', async () => {
    const { servidor, estadosDeRota } = await vencerNoEnvio();
    expect(estadosDeRota()).not.toContain('texto guardado');
    await entrarComo(servidor, USUARIA);
    await screen.findByRole('heading', { level: 1, name: 'Oráculo de Carreira' });
    expect(campo().value).toBe('texto guardado');
  });

  it('sessão vence com texto digitado: outra conta não o vê, nem quem entrar depois', async () => {
    const { servidor, sessao, ir } = await vencerNoEnvio();
    servidor.rotas[ABRIR] = responder(404, { detail: 'x' });
    await entrarComo(servidor, OUTRA);
    expect(await screen.findByText('Esta conversa não existe mais.')).toBeTruthy();
    expect(document.body.textContent).not.toContain('texto guardado');
    servidor.rotas['POST /v1/auth/sair'] = responder(204);
    await act(() => sessao().sair(OUTRA.id));
    servidor.rotas[ABRIR] = detalhe();
    await entrarComo(servidor, USUARIA);
    await act(async () => ir(ENDERECO));
    expect(campo().value).toBe('');
  });

  it.each([
    ['ainda sem resposta', [pergunta('já enviada')], ''],
    ['já respondida', [pergunta('já enviada'), respostaDaArtemis('Sim')], ''],
    ['que não chegou a ser gravada', [], 'já enviada'],
  ])('sessão vence durante a espera e ela volta antes da resposta, com a pergunta %s', async (caso, historico, noCampo) => {
    const { servidor, ir } = await abrirOraculo(ENDERECO, { [PERGUNTAR]: nuncaResponde });
    await waitFor(() => expect(botaoEnviar()).toBeTruthy());
    await userEvent.type(campo(), 'já enviada{Enter}');
    await screen.findByText(ESPERA);
    // Outra conversa, com a sessão já vencida.
    servidor.rotas[`GET ${caminhoDa(SEGUNDA)}`] = semSessao;
    await act(async () => ir(`/oraculo/${SEGUNDA.id}`));
    await screen.findByText('Sua sessão terminou. Entre de novo.');
    servidor.rotas[`GET ${caminhoDa(SEGUNDA)}`] = detalhe([], SEGUNDA);
    servidor.rotas[ABRIR] = detalhe(historico);
    await entrarComo(servidor, USUARIA);
    await screen.findByRole('heading', { level: 1, name: 'Oráculo de Carreira' });
    await act(async () => ir(ENDERECO));
    await waitFor(() => expect(mensagens()).toHaveLength(historico.length));
    await waitFor(() => expect(campo().value).toBe(noCampo));
    expect(screen.queryByText(/Sua pergunta não foi enviada/) !== null).toBe(caso === 'que não chegou a ser gravada');
    if (!noCampo) {
      await userEvent.type(campo(), '{Enter}');
      expect(servidor.quantos(PERGUNTAR)).toBe(1);
    }
  });

  it('sair de propósito descarta o texto', async () => {
    const { servidor, sessao, ir } = await abrirOraculo('/oraculo', { 'POST /v1/auth/sair': responder(204) });
    await userEvent.type(campo(), 'rascunho');
    await act(() => sessao().sair(USUARIA.id));
    await entrarComo(servidor, USUARIA);
    await act(async () => ir('/oraculo'));
    expect(campo().value).toBe('');
  });

  it.each([
    ['conversa aberta', ENDERECO, PERGUNTAR],
    ['conversa nova', '/oraculo', 'POST /v1/conversas'],
  ])('%s: com o cookie de outra conta, nada é enviado e a tela passa a ser a dela', async (_, endereco, envio) => {
    const { servidor } = await abrirOraculo(endereco);
    await waitFor(() => expect(botaoEnviar()).toBeTruthy());
    await userEvent.type(campo(), 'só da Juliana');
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    servidor.rotas[ABRIR] = responder(404, { detail: 'x' });
    await userEvent.click(botaoEnviar());
    expect(await screen.findByText(NADA_GRAVADO)).toBeTruthy();
    expect(servidor.quantos(envio)).toBe(0);
    expect(document.body.textContent).not.toContain('só da Juliana');
    expect(screen.getByRole('link', { name: 'Minha conta' }).textContent).toBe('M');
  });

  it('cookie trocado enquanto a conversa era criada: a pergunta não é enviada', async () => {
    const { servidor } = await abrirOraculo('/oraculo', {
      'POST /v1/conversas': () => {
        servidor.rotas['GET /v1/conta'] = conta(OUTRA);
        servidor.rotas[ABRIR] = responder(404, { detail: 'x' });
        return { status: 201, corpo: CONVERSA };
      },
    });
    await userEvent.type(campo(), 'só da Juliana{Enter}');
    expect(await screen.findByText(TROCADA)).toBeTruthy();
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
  });

  it('conversas lidas com o cookie de outra conta não aparecem na tela da anterior', async () => {
    definirLargura(1440);
    const lista = adiado();
    const { servidor } = await abrirOraculo('/oraculo', { 'GET /v1/conversas': () => lista.promessa });
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    servidor.rotas['GET /v1/conversas'] = pagina([]);
    await act(async () => lista.resolver({ status: 200, corpo: { itens: [{ ...CONVERSA, titulo: 'Da Marina' }], proximo: null } }));
    expect(await screen.findByText(TROCADA)).toBeTruthy();
    expect(screen.queryByText('Da Marina')).toBeNull();
  });

  it('voltar para a aba com outra conta aberta tira da tela a conta anterior', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe([pergunta('Da Juliana'), respostaDaArtemis('Sim')]) });
    await waitFor(() => expect(mensagens()).toHaveLength(2));
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    servidor.rotas[ABRIR] = responder(404, { detail: 'x' });
    await act(async () => {
      window.dispatchEvent(new Event('focus'));
    });
    expect(await screen.findByText(TROCADA)).toBeTruthy();
    expect(screen.queryByText('Da Juliana')).toBeNull();
  });

  it('resposta que chega depois de a conta mudar não aparece', async () => {
    const resposta = adiado();
    const { servidor } = await abrirOraculo(ENDERECO, { [PERGUNTAR]: () => resposta.promessa });
    await waitFor(() => expect(botaoEnviar()).toBeTruthy());
    await userEvent.type(campo(), 'Pergunta{Enter}');
    await screen.findByText(ESPERA);
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    servidor.rotas[ABRIR] = responder(404, { detail: 'x' });
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(await screen.findByText(TALVEZ_GRAVADA)).toBeTruthy();
    expect(screen.queryByText(/Nada foi gravado/)).toBeNull();
    await act(async () => resposta.resolver(respondida('Pergunta', 'Segredo da Juliana')));
    expect(document.body.textContent).not.toContain('Segredo da Juliana');
    expect(document.body.textContent).not.toContain('Pergunta');
  });

  it('a resposta chega com o cookie já de outra conta: não aparece, e o aviso diz que a pergunta pode ter sido gravada', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, {
      [PERGUNTAR]: () => {
        servidor.rotas['GET /v1/conta'] = conta(OUTRA);
        servidor.rotas[ABRIR] = responder(404, { detail: 'x' });
        return respondida('Pergunta', 'Segredo da Juliana');
      },
    });
    await waitFor(() => expect(botaoEnviar()).toBeTruthy());
    await userEvent.type(campo(), 'Pergunta{Enter}');
    expect(await screen.findByText(TALVEZ_GRAVADA)).toBeTruthy();
    expect(document.body.textContent).not.toContain('Segredo da Juliana');
  });
});
