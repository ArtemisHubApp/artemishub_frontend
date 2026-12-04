import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import {
  abrirOraculo,
  ABRIR,
  BOAS_VINDAS,
  botaoEnviar,
  campo,
  CONVERSA,
  detalhe,
  ESPERA,
  gravando,
  historico,
  mensagens,
  pagina,
  pergunta,
  PERGUNTAR,
  respondida,
  respostaDaArtemis,
  SEGUNDA,
  caminhoDa,
} from '../../testes/conversas';
import { definirLargura } from '../../testes/largura';
import { adiado, responder } from '../../testes/servidorFalso';

describe('Oráculo: enviar', () => {
  it('cabeçalho do chat: "Artemis · Conselho de carreira", com os textos aprovados e sem botões de modo', async () => {
    await abrirOraculo();
    expect(screen.getByRole('heading', { level: 2, name: 'Artemis · Conselho de carreira' })).toBeTruthy();
    expect(screen.getByText(/Descubra quanto o mercado paga, conheça seus direitos/)).toBeTruthy();
    expect(campo().placeholder).toBe('Ex.: sou analista de sistemas em SP e ganho R$ 7.500. Está justo?');
    expect(screen.getByText(/Cuide da sua privacidade: não compartilhe nome completo, CPF/)).toBeTruthy();
    const cartao = screen.getByRole('region', { name: 'Conversa com a Artemis' });
    const botoes = within(screen.getByRole('main')).getAllByRole('button');
    expect(botoes).toEqual([
      within(cartao).getByRole('button', { name: 'Suas conversas' }),
      within(cartao).getByRole('button', { name: 'Anexar currículo' }),
      within(cartao).getByRole('button', { name: 'Enviar mensagem' }),
    ]);
    expect(within(cartao).getByText(BOAS_VINDAS)).toBeTruthy();
    expect(screen.getByRole('main').textContent).not.toMatch(/online|microfone|em construção/i);
  });

  /** O topo (sobretítulo, título e descrição) está só para o leitor de tela? */
  const topoEscondido = () =>
    screen.getByRole('heading', { level: 1, name: 'Oráculo de Carreira' }).closest('.sr-only') !== null;
  const comMensagens = { [ABRIR]: detalhe([pergunta('Oi'), respostaDaArtemis('Olá')]) };

  it.each([
    [375, true],
    [1023, true],
    [1024, false],
  ])('com %i px, numa conversa com mensagens o topo fica só para o leitor de tela: %s', async (largura, escondido) => {
    definirLargura(largura);
    await abrirOraculo(`/oraculo/${CONVERSA.id}`, comMensagens);
    await waitFor(() => expect(mensagens()).toHaveLength(2));
    expect(topoEscondido()).toBe(escondido);
    for (const texto of ['Mentoria com IA', /Descubra quanto o mercado paga/]) {
      expect(screen.getByText(texto).closest('.sr-only') !== null).toBe(escondido);
    }
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByText(BOAS_VINDAS)).toBeNull();
  });

  it('no celular, o topo aparece na conversa vazia e sai na primeira pergunta, sem trocar o h1', async () => {
    const resposta = adiado();
    await abrirOraculo('/oraculo', { [PERGUNTAR]: () => resposta.promessa });
    const titulo = screen.getByRole('heading', { level: 1, name: 'Oráculo de Carreira' });
    expect(topoEscondido()).toBe(false);
    await userEvent.type(campo(), 'Oi{Enter}');
    await screen.findByText(ESPERA);
    expect(topoEscondido()).toBe(true);
    // O mesmo elemento: se o foco estiver nele, não se perde.
    expect(screen.getByRole('heading', { level: 1 })).toBe(titulo);
  });

  it('primeiro envio cria a conversa e depois pergunta, um pedido de cada', async () => {
    const { servidor } = await abrirOraculo();
    servidor.rotas[PERGUNTAR] = gravando(servidor.rotas, 'Está justo?', 'Depende da região.');
    const usuaria = userEvent.setup();
    await usuaria.type(campo(), '  Está justo?  ');
    await usuaria.click(botaoEnviar());
    await waitFor(() => expect(mensagens()).toEqual(['VocêEstá justo?', 'ArtemisDepende da região.']));
    expect(servidor.quantos('POST /v1/conversas')).toBe(1);
    expect(servidor.quantos(PERGUNTAR)).toBe(1);
    expect(servidor.pedidos.find((pedido) => pedido.rota === PERGUNTAR)?.corpo).toEqual({ pergunta: 'Está justo?' });
    expect(campo().value).toBe('');
    // O foco fica no campo, e não pula para o título quando o endereço ganha o id.
    expect(document.activeElement).toBe(campo());
  });

  it('se a primeira pergunta falhar, o texto fica no campo e a nova tentativa usa a mesma conversa', async () => {
    const { servidor } = await abrirOraculo('/oraculo', { [PERGUNTAR]: responder(500) });
    const usuaria = userEvent.setup();
    await usuaria.type(campo(), 'Está justo?');
    await usuaria.click(botaoEnviar());
    expect(await screen.findByText(/Sua pergunta não foi enviada\./)).toBeTruthy();
    expect(campo().value).toBe('Está justo?');

    servidor.rotas[PERGUNTAR] = gravando(servidor.rotas, 'Está justo?', 'Depende.');
    await usuaria.click(botaoEnviar());
    await waitFor(() => expect(mensagens()).toHaveLength(2));
    expect(servidor.quantos('POST /v1/conversas')).toBe(1);
    expect(screen.queryByText(/não foi enviada/)).toBeNull();
  });

  it('se criar a conversa falhar, nada é perguntado e o texto fica', async () => {
    const { servidor } = await abrirOraculo('/oraculo', { 'POST /v1/conversas': () => 'sem-rede' });
    const usuaria = userEvent.setup();
    await usuaria.type(campo(), 'Está justo?{Enter}');
    expect(await screen.findByText(/Sua pergunta não foi enviada\..*Confira sua conexão/)).toBeTruthy();
    expect(campo().value).toBe('Está justo?');
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
  });

  it('Enter envia, Shift+Enter quebra linha, duplo envio é um só', async () => {
    const resposta = adiado();
    const { servidor } = await abrirOraculo(`/oraculo/${CONVERSA.id}`, { [PERGUNTAR]: () => resposta.promessa });
    const usuaria = userEvent.setup();
    await waitFor(() => expect(servidor.quantos(ABRIR)).toBeGreaterThan(0));
    await usuaria.type(campo(), 'linha 1{Shift>}{Enter}{/Shift}linha 2');
    expect(campo().value).toBe('linha 1\nlinha 2');
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
    await usuaria.keyboard('{Enter}{Enter}');
    await usuaria.dblClick(botaoEnviar());
    fireEvent.submit(campo().closest('form') as HTMLFormElement);
    await waitFor(() => expect(servidor.quantos(PERGUNTAR)).toBe(1));
    await act(async () => resposta.resolver(respondida('linha 1\nlinha 2', 'ok')));
    expect(servidor.quantos(PERGUNTAR)).toBe(1);
  });

  it('composição de acento (IME) não envia', async () => {
    const { servidor } = await abrirOraculo();
    await userEvent.type(campo(), 'coração');
    fireEvent.keyDown(campo(), { key: 'Enter', isComposing: true });
    fireEvent.keyDown(campo(), { key: 'Enter', keyCode: 229 });
    expect(servidor.quantos('POST /v1/conversas')).toBe(0);
  });

  it('mostra que está pensando e bloqueia só a conversa em espera; a resposta fica na conversa de origem', async () => {
    definirLargura(1440);
    const resposta = adiado();
    const { servidor } = await abrirOraculo(`/oraculo/${CONVERSA.id}`, {
      'GET /v1/conversas': pagina([CONVERSA, SEGUNDA]),
      [`GET ${caminhoDa(SEGUNDA)}`]: detalhe([pergunta('Outra', 'p9'), respostaDaArtemis('Da outra', 'p9')], SEGUNDA),
      [PERGUNTAR]: () => resposta.promessa,
    });
    const usuaria = userEvent.setup();
    await waitFor(() => expect(botaoEnviar()).toBeTruthy());
    await usuaria.type(campo(), 'Primeira{Enter}');
    expect(await screen.findByText(ESPERA)).toBeTruthy();
    expect(mensagens()).toEqual(['VocêPrimeira']);
    expect(botaoEnviar().disabled).toBe(true);
    expect(campo().readOnly).toBe(true);
    expect(campo().value).toBe('');

    await usuaria.click(screen.getByRole('link', { name: 'Licença' }));
    await waitFor(() => expect(mensagens()).toEqual(['VocêOutra', 'ArtemisDa outra']));
    expect(screen.queryByText(ESPERA)).toBeNull();
    expect(campo().readOnly).toBe(false);
    await usuaria.type(campo(), 'rascunho da segunda');
    expect(botaoEnviar().disabled).toBe(false);

    await act(async () => resposta.resolver(respondida('Primeira', 'Resposta da primeira')));
    expect(mensagens()).toEqual(['VocêOutra', 'ArtemisDa outra']);
    expect(campo().value).toBe('rascunho da segunda');

    servidor.rotas[ABRIR] = detalhe([pergunta('Primeira'), respostaDaArtemis('Resposta da primeira')]);
    await usuaria.click(screen.getByRole('link', { name: 'Salário em SP' }));
    await waitFor(() => expect(mensagens()).toEqual(['VocêPrimeira', 'ArtemisResposta da primeira']));
  });

  it('sair para outra tela durante a criação não puxa ela de volta, e a pergunta segue', async () => {
    const criacao = adiado();
    const { servidor, ir } = await abrirOraculo('/oraculo', {
      'POST /v1/conversas': () => criacao.promessa,
      [PERGUNTAR]: () => respondida('Oi', 'Olá'),
    });
    await userEvent.type(campo(), 'Oi{Enter}');
    await waitFor(() => expect(servidor.quantos('POST /v1/conversas')).toBe(1));
    await act(async () => ir('/academia'));
    await act(async () => criacao.resolver({ status: 201, corpo: CONVERSA }));
    await waitFor(() => expect(servidor.quantos(PERGUNTAR)).toBe(1));
    expect(screen.getByRole('heading', { level: 1, name: 'Aprenda para avançar' })).toBeTruthy();
  });

  it('1.000 caracteres e contador sempre visível: 1.001 não envia', async () => {
    const { servidor } = await abrirOraculo();
    const escrever = (quantos: number) => fireEvent.change(campo(), { target: { value: 'a'.repeat(quantos) } });
    expect(screen.getByText('0/1000')).toBeTruthy();
    escrever(12);
    expect(screen.getByText('12/1000')).toBeTruthy();
    escrever(1001);
    expect(screen.getByText('1001/1000')).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe('A pergunta passa de 1.000 caracteres.');
    expect(botaoEnviar().disabled).toBe(true);
    fireEvent.keyDown(campo(), { key: 'Enter' });
    expect(servidor.quantos('POST /v1/conversas')).toBe(0);
    escrever(1000);
    expect(botaoEnviar().disabled).toBe(false);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('só a resposta tem o Markdown formatado; HTML e javascript: aparecem literais e só https vira link', async () => {
    const perigoso = '<img src=x onerror=alert(1)><script>alert(2)</script> **negrito** [clique](javascript:alert(3))';
    const comLink = `${perigoso}\nveja https://example.com/lei.`;
    const { container } = await abrirOraculo(`/oraculo/${CONVERSA.id}`, {
      [ABRIR]: detalhe([pergunta(perigoso), respostaDaArtemis(comLink)]),
    });
    await waitFor(() => expect(mensagens()).toEqual([`Você${perigoso}`, `Artemis${comLink.replaceAll('**', '')}`]));
    expect(historico().querySelector('img, script')).toBeNull();
    expect([...historico().querySelectorAll('strong')].map((trecho) => trecho.textContent)).toEqual(['negrito']);
    const links = within(historico()).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['https://example.com/lei']);
    expect(links[0]?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(links[0]?.getAttribute('target')).toBe('_blank');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('nova mensagem é anunciada (aria-live) e axe passa', async () => {
    const resposta = adiado();
    const { container, servidor } = await abrirOraculo('/oraculo', { [PERGUNTAR]: () => resposta.promessa });
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    await userEvent.type(campo(), 'Oi{Enter}');
    // A região já existe antes de a resposta chegar: é o acréscimo que o leitor de tela lê.
    await screen.findByText(ESPERA);
    const regiao = historico();
    servidor.rotas[ABRIR] = detalhe([pergunta('Oi'), respostaDaArtemis('Olá')]);
    await act(async () => resposta.resolver(respondida('Oi', 'Olá')));
    await waitFor(() => expect(within(regiao).getByText('Olá')).toBeTruthy());
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('nada do que ela escreve vai para o console nem para o armazenamento do navegador', async () => {
    const chamadas: unknown[] = [];
    for (const nivel of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      vi.spyOn(console, nivel).mockImplementation((...args) => chamadas.push(...args));
    }
    await abrirOraculo('/oraculo', { [PERGUNTAR]: () => 'sem-rede' });
    await userEvent.type(campo(), 'segredo-da-pergunta{Enter}');
    await screen.findByText(/não foi enviada/);
    expect(JSON.stringify(chamadas)).not.toContain('segredo-da-pergunta');
    expect(JSON.stringify({ ...localStorage, ...sessionStorage })).toBe('{}');
    vi.restoreAllMocks();
  });
});
