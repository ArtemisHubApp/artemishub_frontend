import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { abrirOraculo, caminhoDa, campo, CONVERSA, detalhe, OUTRA, PERGUNTAR, respondida, SEGUNDA } from '../../testes/conversas';
import {
  AJUSTAR, ajustada, arquivo, clicar, clipe, ENVIO_OK, enviarArquivo, GUARDADO, LEITURA, LER, painel, SALVAR, seletor, TEXTO_LIDO,
} from '../../testes/curriculo';
import { adiado, conta, nuncaResponde, responder, semSessao, type RespostaFalsa } from '../../testes/servidorFalso';

const ENDERECO = `/oraculo/${CONVERSA.id}`;
const FINALIDADE =
  'Guardamos só o texto que você conferir; e-mail, telefone, CPF e CEP são retirados quando reconhecidos, e o arquivo é descartado na hora. O currículo vem ligado nas conversas novas, e o texto pode ir ao Google Gemini e ao Langfuse a cada pergunta, até você desligar na conversa ou apagar o currículo.';
const LENDO = 'Lendo seu currículo. Pode levar até um minuto e meio.';
const GUARDADO_E_LIGADO = 'Currículo guardado e ligado a esta conversa. O que você quer saber sobre ele?';
const GRANDE = 'Arquivo grande demais. Escolha um de até 10 MB.';
const RECUSADO = 'Não deu para ler esse arquivo. Envie um PDF, JPEG ou PNG legível; PDF com até 5 páginas.';

const abrir = async (rotas: Parameters<typeof abrirOraculo>[1] = {}, endereco = ENDERECO) => {
  const aberta = await abrirOraculo(endereco, { ...ENVIO_OK, ...rotas });
  await waitFor(() => expect(clipe().disabled).toBe(false));
  return aberta;
};
const textoDoCurriculo = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Texto do currículo' });
const semVestigio = () => {
  const naTela = [document.body.textContent, ...[...document.querySelectorAll('textarea, input')].map((c) => (c as HTMLInputElement).value)];
  expect(naTela.join('\n')).not.toMatch(/Ana Exemplo|Analista de sistemas/);
  expect(screen.queryByRole('dialog')).toBeNull();
};

describe('Currículo no chat: escolher e ler', () => {
  it('o clipe abre o cartão com os limites e a finalidade; Cancelar volta à conversa sem pedido', async () => {
    const { servidor, container } = await abrir();
    await userEvent.click(clipe());
    expect(screen.getByText('PDF, JPEG ou PNG, até 10 MB. PDF com até 5 páginas.')).toBeTruthy();
    expect(screen.getByText(FINALIDADE)).toBeTruthy();
    expect(seletor().accept).toBe('application/pdf,image/jpeg,image/png');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    await clicar('Cancelar');
    expect(screen.queryByText(FINALIDADE)).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(campo()));
    expect(servidor.quantos(LER)).toBe(0);
  });

  it('sem currículo, a pergunta sai como antes', async () => {
    const { servidor } = await abrir({ [PERGUNTAR]: () => respondida('oi', 'olá') });
    await userEvent.type(campo(), 'oi{Enter}');
    expect(await screen.findByText('olá')).toBeTruthy();
    expect(servidor.quantos(PERGUNTAR)).toBe(1);
    expect(servidor.quantos(AJUSTAR)).toBe(0);
  });

  it('arquivo acima de 10 MB não é enviado', async () => {
    const { servidor } = await abrir();
    const grande = arquivo();
    Object.defineProperty(grande, 'size', { value: 10 * 1024 * 1024 + 1 });
    await enviarArquivo(grande);
    expect(screen.getByRole('alert').textContent).toBe(GRANDE);
    expect(servidor.quantos(LER)).toBe(0);
  });

  it('mostra o progresso com o nome do arquivo; Cancelar aborta e a resposta atrasada é ignorada', async () => {
    const lenta = adiado();
    const { servidor } = await abrir({ [LER]: () => lenta.promessa });
    const espiao = vi.spyOn(globalThis, 'fetch');
    await enviarArquivo();
    expect(await screen.findByText(LENDO)).toBeTruthy();
    expect(screen.getByText('curriculo-ficticio.pdf')).toBeTruthy();
    await waitFor(() => expect(servidor.quantos(LER)).toBe(1));
    const [, opcoes] = espiao.mock.calls.find(([caminho]) => String(caminho).endsWith('/curriculo/leitura')) ?? [];
    expect(opcoes?.signal?.aborted).toBe(false);
    await clicar('Cancelar leitura');
    expect(opcoes?.signal?.aborted).toBe(true);
    await act(async () => lenta.resolver({ status: 200, corpo: LEITURA }));
    expect(screen.queryByText(LENDO)).toBeNull();
    expect(screen.queryByText('curriculo-ficticio.pdf')).toBeNull();
    semVestigio();
  });

  it.each<[number, string]>([
    [413, GRANDE],
    [415, RECUSADO],
    [422, RECUSADO],
  ])('com %i, explica e deixa escolher outro', async (status, mensagem) => {
    const { servidor } = await abrir({ [LER]: responder(status, { detail: 'x' }) });
    await enviarArquivo();
    expect((await screen.findByRole('alert')).textContent).toBe(mensagem);
    servidor.rotas[LER] = responder(200, LEITURA);
    await userEvent.upload(seletor(), arquivo('outro.png', 'image/png'));
    expect(await painel()).toBeTruthy();
  });

  it.each<[string, RespostaFalsa, string]>([
    ['503', { status: 503, corpo: { detail: 'x' } }, 'O leitor de currículo está ocupado ou fora do ar.'],
    ['sem conexão', 'sem-rede', 'Não foi possível falar com a Artemis. Confira sua conexão e tente de novo.'],
  ])('com %s, "Tentar de novo" reenvia o mesmo arquivo', async (_, resposta, mensagem) => {
    const { servidor } = await abrir({ [LER]: () => resposta });
    await enviarArquivo();
    expect((await screen.findByRole('alert')).textContent).toBe(mensagem);
    servidor.rotas[LER] = responder(200, LEITURA);
    await clicar('Tentar de novo');
    expect(await painel()).toBeTruthy();
    const enviados = servidor.pedidos.filter((p) => p.rota === LER).map((p) => (p.corpo as FormData).get('arquivo') as File);
    expect(enviados.map((f) => f.size)).toEqual([arquivo().size, arquivo().size]);
  });

  it('401 na leitura encerra a sessão e descarta tudo', async () => {
    await abrir({ [LER]: semSessao });
    await enviarArquivo();
    expect(await screen.findByText('Sua sessão terminou. Entre de novo.')).toBeTruthy();
    expect(document.body.textContent).not.toContain('curriculo-ficticio');
  });

  it('com outra conta no cookie, o arquivo nem é enviado', async () => {
    const { servidor } = await abrir();
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    await enviarArquivo();
    expect(await screen.findByText(/A conta aberta neste navegador mudou.*Nada foi gravado/)).toBeTruthy();
    expect(servidor.quantos(LER)).toBe(0);
  });

  it.each([
    ['outra conversa', `/oraculo/${SEGUNDA.id}`],
    ['outra tela', '/conta'],
  ])('ir para %s durante a leitura descarta o arquivo', async (_, destino) => {
    const lenta = adiado();
    const { servidor, ir } = await abrir({ [LER]: () => lenta.promessa, [`GET ${caminhoDa(SEGUNDA)}`]: detalhe([], SEGUNDA) });
    await enviarArquivo();
    await waitFor(() => expect(servidor.quantos(LER)).toBe(1));
    await act(async () => ir(destino));
    await act(async () => lenta.resolver({ status: 200, corpo: LEITURA }));
    await act(async () => ir(ENDERECO));
    expect(screen.queryByText(LENDO)).toBeNull();
    semVestigio();
  });
});

describe('Currículo no chat: conferir e guardar', () => {
  it('mostra o texto para corrigir, o que sai por escolha e o que sai sempre; nada é gravado antes', async () => {
    const { servidor } = await abrir();
    await enviarArquivo();
    const dialogo = await painel();
    expect(within(dialogo).getByText('Corrija o que foi lido errado. Nada foi guardado ainda.')).toBeTruthy();
    expect(textoDoCurriculo().value).toBe(TEXTO_LIDO);
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Nome: Ana Exemplo' }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Endereço: Rua Exemplo, 100' }).checked).toBe(true);
    expect(within(dialogo).getByText('E-mail, telefone, CPF e CEP são retirados quando reconhecidos. Confira se não sobrou nenhum no texto.')).toBeTruthy();
    expect(within(dialogo).getByText('Encontrados: ana@example.com')).toBeTruthy();
    expect(await violacoesDeAcessibilidade(dialogo)).toEqual([]);
    expect(servidor.quantos(SALVAR) + servidor.quantos(AJUSTAR)).toBe(0);
  });

  it('o texto lido é texto puro', async () => {
    await abrir({ [LER]: responder(200, { ...LEITURA, texto: '<img src=x onerror=alert(1)>' }) });
    await enviarArquivo();
    await painel();
    expect(textoDoCurriculo().value).toBe('<img src=x onerror=alert(1)>');
    expect(document.querySelector('img[src="x"]')).toBeNull();
  });

  it('guarda o texto corrigido e liga na conversa atual, convidando a perguntar', async () => {
    const guardar = vi.spyOn(Storage.prototype, 'setItem');
    const log = vi.spyOn(console, 'log');
    const { servidor, estadosDeRota } = await abrir();
    await enviarArquivo();
    await painel();
    await userEvent.type(textoDoCurriculo(), ' pleno');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Endereço: Rua Exemplo, 100' }));
    await clicar('Guardar currículo');
    expect(await screen.findByText(GUARDADO_E_LIGADO)).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(servidor.pedidos.find((p) => p.rota === SALVAR)?.corpo).toEqual({
      texto: `${TEXTO_LIDO} pleno`,
      origem: 'pdf_texto',
      modelo: 'pymupdf',
      retirar: ['Ana Exemplo', 'ana@example.com'],
    });
    expect(servidor.pedidos.find((p) => p.rota === AJUSTAR)?.corpo).toEqual({ usa_curriculo: true });
    expect(servidor.quantos('POST /v1/conversas')).toBe(0);
    expect(servidor.pedidos.findIndex((p) => p.rota === SALVAR)).toBeLessThan(servidor.pedidos.findIndex((p) => p.rota === AJUSTAR));
    expect([guardar.mock.calls, log.mock.calls]).toEqual([[], []]);
    expect(estadosDeRota() + window.location.href).not.toContain('Analista');
    guardar.mockRestore();
    log.mockRestore();
  });

  it('avisa quando um trecho marcado para retirar não está mais no texto', async () => {
    await abrir();
    await enviarArquivo();
    await painel();
    await userEvent.clear(textoDoCurriculo());
    await userEvent.type(textoDoCurriculo(), 'Ana Exempla, Rua Exemplo, 100');
    expect(screen.getByText('"Ana Exemplo" não está mais no texto como foi lido. Se mudou esse trecho, apague-o à mão.')).toBeTruthy();
  });

  it('e-mail corrigido só em parte: manda apagar à mão, sem impedir de guardar', async () => {
    await abrir({ [LER]: responder(200, { ...LEITURA, texto: 'joana[a]example.com', trechos: [{ categoria: 'email', texto: 'joana[a]example.com' }] }) });
    await enviarArquivo();
    await painel();
    const aviso = '"joana[a]example.com" não está mais no texto como foi lido. Se você mudou esse dado, apague-o à mão antes de guardar.';
    expect(screen.queryByText(aviso)).toBeNull();
    await userEvent.clear(textoDoCurriculo());
    await userEvent.type(textoDoCurriculo(), 'joana@example.com');
    expect(screen.getByText(aviso)).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Guardar currículo' }).disabled).toBe(false);
  });

  it('texto vazio não pode ser guardado', async () => {
    await abrir();
    await enviarArquivo();
    await painel();
    await userEvent.clear(textoDoCurriculo());
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Guardar currículo' }).disabled).toBe(true);
  });

  it('Descartar apaga o texto sem gravar', async () => {
    const { servidor } = await abrir();
    await enviarArquivo();
    await painel();
    await clicar('Descartar');
    semVestigio();
    expect(servidor.quantos(SALVAR)).toBe(0);
    await waitFor(() => expect(document.activeElement).toBe(campo()));
  });

  it.each<[string, RespostaFalsa, string]>([
    ['422', { status: 422, corpo: { detail: [] } }, 'O texto não foi aceito. Confira se ele não ficou vazio ou longo demais.'],
    ['sem resposta', 'sem-rede', 'Não deu para confirmar se o currículo foi guardado. Tente guardar de novo.'],
    ['503', { status: 503 }, 'Não deu para guardar o currículo. A Artemis está fora do ar no momento. Tente de novo em instantes.'],
  ])('com %s ao guardar, o que ela corrigiu fica no campo', async (_, resposta, mensagem) => {
    const { servidor } = await abrir({ [SALVAR]: () => resposta });
    await enviarArquivo();
    await painel();
    await userEvent.type(textoDoCurriculo(), ' corrigido');
    await clicar('Guardar currículo');
    expect((await screen.findByRole('alert')).textContent).toBe(mensagem);
    expect(textoDoCurriculo().value).toBe(`${TEXTO_LIDO} corrigido`);
    expect(servidor.quantos(AJUSTAR)).toBe(0);
  });

  it('401 ao guardar encerra a sessão e descarta o texto', async () => {
    await abrir({ [SALVAR]: semSessao });
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    expect(await screen.findByText('Sua sessão terminou. Entre de novo.')).toBeTruthy();
    semVestigio();
  });

  it('com outra conta no cookie, não grava', async () => {
    const { servidor } = await abrir();
    await enviarArquivo();
    await painel();
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    await clicar('Guardar currículo');
    expect(await screen.findByText(/A conta aberta neste navegador mudou/)).toBeTruthy();
    expect(servidor.quantos(SALVAR)).toBe(0);
    semVestigio();
  });

  it('se a conta muda durante a gravação, não liga e não afirma que nada foi gravado', async () => {
    const { servidor } = await abrir();
    servidor.rotas[SALVAR] = () => {
      servidor.rotas['GET /v1/conta'] = conta(OUTRA);
      return { status: 200, corpo: GUARDADO };
    };
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    expect(await screen.findByText(/A mudança no seu currículo pode ter sido gravada na conta anterior/)).toBeTruthy();
    expect(servidor.quantos(AJUSTAR)).toBe(0);
  });

  it('se ligar falha, diz que foi guardado e tenta só ligar de novo', async () => {
    const { servidor } = await abrir({ [AJUSTAR]: () => 'sem-rede' });
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Seu currículo foi guardado, mas não deu para confirmar que ele ficou ligado a esta conversa.',
    );
    servidor.rotas[AJUSTAR] = ajustada(true);
    await clicar('Tentar ligar de novo');
    expect(await screen.findByText(GUARDADO_E_LIGADO)).toBeTruthy();
    expect(servidor.quantos(SALVAR)).toBe(1);
  });

  it('409 ao ligar: o currículo já não está guardado', async () => {
    await abrir({ [AJUSTAR]: responder(409, { detail: 'x' }) });
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    expect((await screen.findByRole('alert')).textContent).toBe('O currículo não está mais guardado. Envie de novo.');
    expect(screen.queryByRole('button', { name: 'Tentar ligar de novo' })).toBeNull();
  });

  it('na conversa nova, cria a conversa (que já nasce ligada) e fica nela', async () => {
    const nascida = { ...CONVERSA, usa_curriculo: true };
    const { servidor } = await abrir({ 'POST /v1/conversas': responder(201, nascida), [`GET ${caminhoDa()}`]: detalhe([], nascida) }, '/oraculo');
    await enviarArquivo();
    await painel();
    expect(servidor.quantos('POST /v1/conversas')).toBe(0);
    await clicar('Guardar currículo');
    expect(await screen.findByText(GUARDADO_E_LIGADO)).toBeTruthy();
    expect(servidor.quantos('POST /v1/conversas')).toBe(1);
    expect(servidor.quantos(AJUSTAR)).toBe(0);
    await waitFor(() => expect(servidor.quantos(`GET ${caminhoDa()}`)).toBe(1));
    expect(screen.getByText(GUARDADO_E_LIGADO)).toBeTruthy();
  });

  it('na conversa nova que nasce desligada, liga com o PATCH', async () => {
    const { servidor } = await abrir({}, '/oraculo');
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    expect(await screen.findByText(GUARDADO_E_LIGADO)).toBeTruthy();
    expect(servidor.pedidos.find((p) => p.rota === AJUSTAR)?.corpo).toEqual({ usa_curriculo: true });
  });

  it('o aviso de guardado sai quando ela pergunta', async () => {
    await abrir({ [PERGUNTAR]: nuncaResponde });
    await enviarArquivo();
    await painel();
    await clicar('Guardar currículo');
    await screen.findByText(GUARDADO_E_LIGADO);
    await userEvent.type(campo(), 'oi{Enter}');
    await waitFor(() => expect(screen.queryByText(GUARDADO_E_LIGADO)).toBeNull());
  });
});
