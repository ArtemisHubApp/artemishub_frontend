import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { ABRIR, CONVERSA, detalhe, OUTRA, pagina } from '../../testes/conversas';
import { APAGAR, arquivo, clicar, GUARDADO, LEITURA, LER, painel, SALVAR, seletor, VER } from '../../testes/curriculo';
import { montar } from '../../testes/montar';
import { adiado, conta, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

const SEM_CURRICULO = 'Você não tem currículo guardado. Enviar é opcional: se quiser, use o clipe no Oráculo de Carreira.';
const CONFIRMACAO =
  'Apagar o currículo guardado? Ele deixa de ir junto com as perguntas em todas as conversas. Não dá para desfazer.';
const ha = responder(200, GUARDADO);
const naoHa = responder(404, { detail: 'x' });

async function abrirConta(rotas: Parameters<typeof servidorFalso>[0] = {}, caminho = '/conta') {
  const servidor = servidorFalso({
    'GET /v1/conta': conta(USUARIA),
    'GET /v1/conversas': pagina([]),
    [VER]: ha,
    ...rotas,
  });
  const tela = montar(caminho);
  await act(async () => {});
  return { ...tela, servidor };
}
const botao = (name: string) => screen.queryByRole('button', { name });

describe('Minha conta: Meu currículo', () => {
  it('mostra a data e o texto, como texto puro, inteiro só quando ela pede', async () => {
    const { container } = await abrirConta({ [VER]: responder(200, { ...GUARDADO, texto: '<b>Analista</b>' }) });
    expect(await screen.findByText('Guardado em 1º de dezembro de 2026.')).toBeTruthy();
    const texto = screen.getByText('<b>Analista</b>');
    expect(texto.className).toContain('line-clamp-3');
    await clicar('Ver texto completo');
    expect(texto.className).not.toContain('line-clamp-3');
    expect(botao('Mostrar menos')).toBeTruthy();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('404 quer dizer que não há; nada insiste para enviar', async () => {
    await abrirConta({ [VER]: naoHa });
    expect(await screen.findByText(SEM_CURRICULO)).toBeTruthy();
    expect(botao('Apagar currículo')).toBeNull();
    expect(botao('Trocar currículo')).toBeNull();
  });

  it('falha ao carregar oferece tentar de novo', async () => {
    const { servidor } = await abrirConta({ [VER]: responder(503) });
    await screen.findByText(/fora do ar/);
    servidor.rotas[VER] = ha;
    await clicar('Tentar de novo');
    expect(await screen.findByText('Guardado em 1º de dezembro de 2026.')).toBeTruthy();
  });

  it('401 encerra a sessão', async () => {
    await abrirConta({ [VER]: semSessao });
    expect(await screen.findByText('Sua sessão terminou. Entre de novo.')).toBeTruthy();
  });

  it('se o cookie mudou durante a leitura, o currículo da outra conta não aparece na tela de antes', async () => {
    const adiada = adiado();
    const { servidor } = await abrirConta({ [VER]: () => adiada.promessa });
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    servidor.rotas[VER] = naoHa;
    await act(async () => adiada.resolver({ status: 200, corpo: { ...GUARDADO, texto: 'texto de outra' } }));
    expect(await screen.findByText(/A conta aberta neste navegador mudou/)).toBeTruthy();
    expect(document.body.textContent).not.toContain('texto de outra');
  });

  it('apagar pede confirmação; Cancelar não pede nada', async () => {
    const { servidor } = await abrirConta({ [APAGAR]: responder(204) });
    await screen.findByText('Guardado em 1º de dezembro de 2026.');
    await clicar('Apagar currículo');
    expect(screen.getByText(CONFIRMACAO)).toBeTruthy();
    expect(document.activeElement?.textContent).toBe(CONFIRMACAO);
    await clicar('Cancelar');
    expect(screen.queryByText(CONFIRMACAO)).toBeNull();
    expect(servidor.quantos(APAGAR)).toBe(0);
  });

  it.each([204, 404])('apagar (%i) tira o texto da tela', async (status) => {
    const { servidor } = await abrirConta({ [APAGAR]: responder(status, status === 204 ? undefined : { detail: 'x' }) });
    await screen.findByText('Guardado em 1º de dezembro de 2026.');
    await clicar('Apagar currículo');
    servidor.rotas[VER] = naoHa;
    await clicar('Apagar');
    expect(await screen.findByText('Currículo apagado.')).toBeTruthy();
    expect(await screen.findByText(SEM_CURRICULO)).toBeTruthy();
    expect(document.body.textContent).not.toContain('Empresa Fictícia');
  });

  it('sem resposta ao apagar, não afirma e relê', async () => {
    const { servidor } = await abrirConta({ [APAGAR]: () => 'sem-rede' });
    await screen.findByText('Guardado em 1º de dezembro de 2026.');
    await clicar('Apagar currículo');
    await clicar('Apagar');
    expect((await screen.findByRole('alert')).textContent).toContain('Não deu para confirmar se o currículo foi apagado.');
    await waitFor(() => expect(servidor.quantos(VER)).toBeGreaterThan(1));
    expect(screen.getByText('Guardado em 1º de dezembro de 2026.')).toBeTruthy();
  });

  it('com outra conta no cookie, não apaga', async () => {
    const { servidor } = await abrirConta({ [APAGAR]: responder(204) });
    await screen.findByText('Guardado em 1º de dezembro de 2026.');
    await clicar('Apagar currículo');
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    await clicar('Apagar');
    expect(await screen.findByText(/A conta aberta neste navegador mudou.*Nada foi gravado/)).toBeTruthy();
    expect(servidor.quantos(APAGAR)).toBe(0);
  });

  it('apagado, nenhuma conversa aberta segue mostrando o currículo ligado', async () => {
    const ligada = { ...CONVERSA, usa_curriculo: true };
    const { servidor, ir } = await abrirConta({ [ABRIR]: detalhe([], ligada), [APAGAR]: responder(204) }, `/oraculo/${CONVERSA.id}`);
    await screen.findByText('Currículo ligado: vai junto com suas perguntas.');
    await act(async () => ir('/conta'));
    await screen.findByText('Guardado em 1º de dezembro de 2026.');
    await clicar('Apagar currículo');
    await clicar('Apagar');
    await screen.findByText('Currículo apagado.');
    // Enquanto a releitura não volta, o que está na memória já está desligado.
    servidor.rotas[ABRIR] = () => new Promise(() => {});
    await act(async () => ir(`/oraculo/${CONVERSA.id}`));
    expect(screen.queryByText('Currículo ligado: vai junto com suas perguntas.')).toBeNull();
  });

  it('trocar passa pela mesma escolha e conferência, sem mexer em conversas', async () => {
    const novo = { ...GUARDADO, texto: 'Cientista de dados' };
    const { servidor } = await abrirConta({ [LER]: responder(200, LEITURA), [SALVAR]: responder(200, novo) });
    await screen.findByText('Guardado em 1º de dezembro de 2026.');
    await clicar('Trocar currículo');
    expect(screen.getByText('PDF, JPEG ou PNG, até 10 MB. PDF com até 5 páginas.')).toBeTruthy();
    await userEvent.upload(seletor(), arquivo());
    await painel();
    expect(servidor.quantos(SALVAR)).toBe(0);
    servidor.rotas[VER] = responder(200, novo);
    await clicar('Guardar currículo');
    expect(await screen.findByText('Currículo guardado. A Artemis ainda não usa o currículo nas respostas.')).toBeTruthy();
    expect(await screen.findByText('Cientista de dados')).toBeTruthy();
    expect(servidor.pedidos.filter((p) => p.rota.startsWith('PATCH'))).toEqual([]);
  });
});
