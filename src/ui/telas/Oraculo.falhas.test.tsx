import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  abrirOraculo, ABRIR, botaoEnviar, campo, CONVERSA, detalhe, ESPERA, mensagens, OCUPADA, pergunta, PERGUNTAR,
  respondida, respostaDaArtemis,
} from '../../testes/conversas';
import { nuncaResponde, responder } from '../../testes/servidorFalso';

const SEM_RESPOSTA = 'Esta pergunta ficou sem resposta.';
const ENDERECO = `/oraculo/${CONVERSA.id}`;
const antiga = [pergunta('Antiga', 'p0'), respostaDaArtemis('Resposta antiga', 'p0')];

async function abrirComHistorico(rotas: Parameters<typeof abrirOraculo>[1]) {
  const aberta = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe(antiga), ...rotas });
  await waitFor(() => expect(mensagens()).toHaveLength(2));
  return aberta;
}

async function enviar(texto: string) {
  await userEvent.type(campo(), `${texto}{Enter}`);
}

describe('Oráculo: falhas', () => {
  it('409 ocupada: o texto fica no campo, relê a conversa e avisa', async () => {
    const { servidor } = await abrirComHistorico({ [PERGUNTAR]: responder(409, { detail: 'x', codigo: 'ocupada' }) });
    const leituras = servidor.quantos(ABRIR);
    await enviar('Nova');
    expect(await screen.findByText(OCUPADA)).toBeTruthy();
    expect(campo().value).toBe('Nova');
    expect(servidor.quantos(ABRIR)).toBe(leituras + 1);
    expect(botaoEnviar().disabled).toBe(false);
  });

  it('409 expirada: o texto fica no campo e a pergunta gravada aparece sem resposta', async () => {
    const { servidor } = await abrirComHistorico({ [PERGUNTAR]: responder(409, { detail: 'x', codigo: 'expirada' }) });
    servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('Nova', 'p1')]);
    await enviar('Nova');
    expect(await screen.findByText(/A resposta demorou demais e foi descartada\./)).toBeTruthy();
    expect(campo().value).toBe('Nova');
    expect(screen.getByText(SEM_RESPOSTA)).toBeTruthy();
  });

  it.each([
    ['ocupada', OCUPADA],
    ['expirada', /A resposta demorou demais e foi descartada\./],
  ])('409 %s: o aviso sai quando a resposta aparece', async (codigo, aviso) => {
    const { servidor } = await abrirComHistorico({ [PERGUNTAR]: responder(409, { detail: 'x', codigo }) });
    servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('A que corre', 'p5')]);
    await enviar('Nova');
    expect(await screen.findByText(aviso)).toBeTruthy();
    servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('A que corre', 'p5'), respostaDaArtemis('Pronta', 'p5')]);
    await userEvent.click(screen.getByRole('button', { name: 'Atualizar conversa' }));
    await waitFor(() => expect(mensagens().at(-1)).toBe('ArtemisPronta'));
    expect(screen.queryByText(aviso)).toBeNull();
    expect(campo().value).toBe('Nova');
  });

  it('409 ocupada com a resposta já na releitura: não há aviso a dar', async () => {
    const { servidor } = await abrirComHistorico({ [PERGUNTAR]: responder(409, { detail: 'x', codigo: 'ocupada' }) });
    servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('A que corria', 'p5'), respostaDaArtemis('Pronta', 'p5')]);
    await enviar('Nova');
    await waitFor(() => expect(mensagens().at(-1)).toBe('ArtemisPronta'));
    expect(screen.queryByText(OCUPADA)).toBeNull();
    expect(campo().value).toBe('Nova');
  });

  it.each([
    ['a rede cai', () => 'sem-rede' as const],
    ['a API responde 503', responder(503)],
    ['o proxy responde 502', responder(502)],
  ])('%s depois de enviar, com a pergunta gravada: relê e não oferece reenviar', async (_, falha) => {
    const { servidor } = await abrirComHistorico({
      [PERGUNTAR]: () => {
        servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('Nova', 'p1')]);
        return falha();
      },
    });
    await enviar('Nova');
    expect(await screen.findByText(SEM_RESPOSTA)).toBeTruthy();
    expect(mensagens().at(-1)).toContain('VocêNova');
    expect(campo().value).toBe('');
    expect(screen.queryByText(/não foi enviada/)).toBeNull();
    expect(servidor.quantos(PERGUNTAR)).toBe(1);
  });

  it('resposta gravada mas perdida no caminho: aparece na releitura, sem aviso', async () => {
    const { servidor } = await abrirComHistorico({
      [PERGUNTAR]: () => {
        servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('Nova', 'p1'), respostaDaArtemis('Chegou', 'p1')]);
        return 'sem-rede';
      },
    });
    await enviar('Nova');
    await waitFor(() => expect(mensagens().at(-1)).toBe('ArtemisChegou'));
    expect(campo().value).toBe('');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('prazo de 75 s: continua esperando até lá, depois relê e não duplica a pergunta', async () => {
    const { servidor } = await abrirComHistorico({ [PERGUNTAR]: nuncaResponde });
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const usuaria = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    await usuaria.type(campo(), 'Nova{Enter}');
    await screen.findByText(ESPERA);
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(screen.getByText(ESPERA)).toBeTruthy();
    servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('Nova', 'p1')]);
    await act(() => vi.advanceTimersByTimeAsync(15_000));
    expect(await screen.findByText(SEM_RESPOSTA)).toBeTruthy();
    expect(campo().value).toBe('');
    expect(servidor.quantos(PERGUNTAR)).toBe(1);
  });

  it('falha sem a pergunta gravada: o texto fica e ela pode enviar de novo', async () => {
    await abrirComHistorico({ [PERGUNTAR]: () => 'sem-rede' });
    await enviar('Nova');
    expect(await screen.findByText(/Sua pergunta não foi enviada\./)).toBeTruthy();
    expect(campo().value).toBe('Nova');
    expect(botaoEnviar().disabled).toBe(false);
  });

  it('sem conseguir reler, não deixa reenviar até verificar', async () => {
    const { servidor } = await abrirComHistorico({
      [PERGUNTAR]: () => {
        servidor.rotas[ABRIR] = () => 'sem-rede';
        return 'sem-rede';
      },
    });
    await enviar('Nova');
    expect(await screen.findByText(/Não deu para confirmar se a pergunta foi enviada\./)).toBeTruthy();
    expect(campo().value).toBe('Nova');
    expect(botaoEnviar().disabled).toBe(true);
    await userEvent.type(campo(), '{Enter}');
    expect(servidor.quantos(PERGUNTAR)).toBe(1);

    servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('Nova', 'p1')]);
    await userEvent.click(screen.getByRole('button', { name: 'Verificar de novo' }));
    expect(await screen.findByText(SEM_RESPOSTA)).toBeTruthy();
    expect(campo().value).toBe('');
    expect(screen.queryByText(/Não deu para confirmar/)).toBeNull();
    expect(document.activeElement).toBe(campo());
  });

  it('o que ela reescreveu durante a dúvida não é apagado pela verificação', async () => {
    const { servidor } = await abrirComHistorico({
      [PERGUNTAR]: () => {
        servidor.rotas[ABRIR] = () => 'sem-rede';
        return 'sem-rede';
      },
    });
    await enviar('Nova');
    await screen.findByText(/Não deu para confirmar/);
    await userEvent.type(campo(), ' e mais isto');
    servidor.rotas[ABRIR] = detalhe([...antiga, pergunta('Nova', 'p1')]);
    await userEvent.click(screen.getByRole('button', { name: 'Verificar de novo' }));
    await screen.findByText(SEM_RESPOSTA);
    expect(campo().value).toBe('Nova e mais isto');
  });

  it('404 ao perguntar sem conseguir conferir a conta ainda diz o que houve', async () => {
    const { servidor } = await abrirComHistorico({
      [PERGUNTAR]: () => {
        servidor.rotas['GET /v1/conta'] = () => 'sem-rede';
        return { status: 404, corpo: { detail: 'x' } };
      },
    });
    await enviar('Nova');
    expect(await screen.findByText(/Sua pergunta não foi enviada\./)).toBeTruthy();
    expect(campo().value).toBe('Nova');
  });

  it('pergunta sem resposta no histórico: aviso, e a última pode ser atualizada', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe([pergunta('Um', 'p1'), pergunta('Dois', 'p2')]) });
    await waitFor(() => expect(screen.getAllByText(SEM_RESPOSTA)).toHaveLength(2));
    const atualizar = screen.getByRole('button', { name: 'Atualizar conversa' });
    servidor.rotas[ABRIR] = detalhe([pergunta('Um', 'p1'), pergunta('Dois', 'p2'), respostaDaArtemis('Agora sim', 'p2')]);
    await userEvent.click(atualizar);
    await waitFor(() => expect(screen.getAllByText(SEM_RESPOSTA)).toHaveLength(1));
    expect(screen.queryByRole('button', { name: 'Atualizar conversa' })).toBeNull();
    expect(document.activeElement).toBe(campo());
  });

  it('agentes fora do ar: o texto que o backend gravou aparece como veio', async () => {
    await abrirComHistorico({ [PERGUNTAR]: () => respondida('Nova', 'Não consegui responder agora, tente de novo') });
    await enviar('Nova');
    await waitFor(() => expect(mensagens().at(-1)).toBe('ArtemisNão consegui responder agora, tente de novo'));
  });

  it('conversa que não carrega oferece tentar de novo e não deixa enviar', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [ABRIR]: responder(503) });
    expect(await screen.findByText('A Artemis está fora do ar no momento. Tente de novo em instantes.')).toBeTruthy();
    await userEvent.type(campo(), 'Oi{Enter}');
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
    servidor.rotas[ABRIR] = detalhe(antiga);
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(mensagens()).toHaveLength(2));
    expect(botaoEnviar().disabled).toBe(false);
  });

  it.each([404, 422])('conversa que responde %i: diz que não existe e leva a uma nova', async (status) => {
    await abrirOraculo(ENDERECO, { [ABRIR]: responder(status, { detail: 'x' }) });
    expect(await screen.findByText('Esta conversa não existe mais.')).toBeTruthy();
    expect(screen.queryByRole('textbox')).toBeNull();
    await userEvent.click(screen.getByRole('link', { name: 'Nova conversa' }));
    expect(campo().value).toBe('');
    // O link sumiu: o foco vai para o título, não se perde.
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));
  });

  it('conversa apagada em outro lugar antes do envio: o texto passa para uma nova', async () => {
    await abrirComHistorico({ [PERGUNTAR]: responder(404, { detail: 'x' }) });
    await enviar('Nova');
    await userEvent.click(await screen.findByRole('link', { name: 'Nova conversa' }));
    expect(campo().value).toBe('Nova');
  });
});
