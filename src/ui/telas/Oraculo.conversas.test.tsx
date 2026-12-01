import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import {
  abrirOraculo, ABRIR, campo, caminhoDa, CONVERSA, detalhe, mensagens, pagina, pergunta, PERGUNTAR, respondida,
  respostaDaArtemis, SEGUNDA,
} from '../../testes/conversas';
import { definirLargura } from '../../testes/largura';
import { adiado, responder } from '../../testes/servidorFalso';

const FRASE = 'Você não precisa soar “perfeita”. Precisa soar dona do que fez.';
const botaoDoPainel = () => screen.getByRole('button', { name: 'Suas conversas' });
const nomesDosLinks = (onde: HTMLElement) => within(onde).queryAllByRole('link').map((link) => link.textContent);
const listaLateral = () => screen.getByRole('region', { name: 'Suas conversas' });

describe('Oráculo: suas conversas', () => {
  it('painel de conversas no celular abre, fecha com Esc e ao escolher, e devolve o foco', async () => {
    const { container, servidor } = await abrirOraculo('/oraculo', {
      'GET /v1/conversas': pagina([CONVERSA]),
      [ABRIR]: detalhe([pergunta('Guardada'), respostaDaArtemis('Sim')]),
    });
    // Sem abrir o painel, a lista nem é pedida.
    expect(servidor.quantos('GET /v1/conversas')).toBe(0);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText(FRASE)).toBeNull();
    const usuaria = userEvent.setup();

    await usuaria.click(botaoDoPainel());
    const painel = screen.getByRole('dialog', { name: 'Suas conversas' });
    await within(painel).findByRole('link', { name: 'Salário em SP' });
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    await usuaria.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(botaoDoPainel());

    await usuaria.click(botaoDoPainel());
    await usuaria.click(screen.getByRole('button', { name: 'Fechar suas conversas' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(botaoDoPainel());

    await usuaria.click(botaoDoPainel());
    await usuaria.click(await screen.findByRole('link', { name: 'Salário em SP' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(mensagens()).toEqual(['VocêGuardada', 'ArtemisSim']));
    expect(document.activeElement).toBe(botaoDoPainel());
  });

  it('no computador a lista fica ao lado, marca a aberta e não há botão de painel nem de apagar', async () => {
    definirLargura(1440);
    await abrirOraculo(`/oraculo/${CONVERSA.id}`, { 'GET /v1/conversas': pagina([CONVERSA, { ...SEGUNDA, titulo: null }]) });
    const lista = listaLateral();
    await waitFor(() => expect(nomesDosLinks(lista)).toEqual(['Salário em SP', 'Conversa sem pergunta', 'Nova conversa']));
    expect(within(lista).getByRole('link', { name: 'Salário em SP' }).getAttribute('aria-current')).toBe('page');
    expect(screen.queryByRole('button', { name: 'Suas conversas' })).toBeNull();
    expect(within(lista).queryAllByRole('button')).toEqual([]);
    expect(screen.getByText(FRASE)).toBeTruthy();
  });

  it('carregar mais conversas: sem repetir, e o foco vai para a primeira que chegou', async () => {
    definirLargura(1440);
    const terceira = { ...SEGUNDA, id: 'aaaaaaaa-0000-4000-8000-000000000003', titulo: 'Negociação' };
    const resto = adiado();
    const { servidor } = await abrirOraculo('/oraculo', {
      'GET /v1/conversas': pagina([CONVERSA, SEGUNDA], 'c1'),
      'GET /v1/conversas?cursor=c1': () => resto.promessa,
    });
    const mais = await screen.findByRole('button', { name: 'Carregar mais conversas' });
    await userEvent.dblClick(mais);
    expect(servidor.quantos('GET /v1/conversas?cursor=c1')).toBe(1);
    await act(async () => resto.resolver({ status: 200, corpo: { itens: [SEGUNDA, terceira], proximo: null } }));
    await waitFor(() => expect(nomesDosLinks(listaLateral())).toEqual(['Salário em SP', 'Licença', 'Negociação', 'Nova conversa']));
    expect(screen.queryByRole('button', { name: 'Carregar mais conversas' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Negociação' }));
  });

  it('depois de perguntar, a conversa sobe na lista sem perder as já carregadas', async () => {
    definirLargura(1440);
    const { servidor } = await abrirOraculo(`/oraculo/${SEGUNDA.id}`, {
      'GET /v1/conversas': pagina([CONVERSA], 'c1'),
      'GET /v1/conversas?cursor=c1': pagina([SEGUNDA]),
      [`GET ${caminhoDa(SEGUNDA)}`]: detalhe([], SEGUNDA),
      [`POST ${caminhoDa(SEGUNDA)}/mensagens`]: () => respondida('Oi', 'Olá'),
    });
    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais conversas' }));
    await screen.findByRole('link', { name: 'Licença' });
    servidor.rotas['GET /v1/conversas'] = pagina([SEGUNDA], 'c2');
    await userEvent.type(campo(), 'Oi{Enter}');
    await waitFor(() => expect(nomesDosLinks(listaLateral())).toEqual(['Licença', 'Salário em SP', 'Nova conversa']));
    expect(screen.queryByRole('button', { name: 'Carregar mais conversas' })).toBeNull();
  });

  it('lista vazia e lista que não carrega', async () => {
    definirLargura(1440);
    const { servidor } = await abrirOraculo('/oraculo', { 'GET /v1/conversas': responder(503) });
    const tentar = await screen.findByRole('button', { name: 'Tentar de novo' });
    servidor.rotas['GET /v1/conversas'] = pagina([]);
    await userEvent.click(tentar);
    expect(await screen.findByText('Você ainda não tem conversas.')).toBeTruthy();
    expect(document.activeElement).toBe(within(listaLateral()).getByRole('link', { name: 'Nova conversa' }));
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
  });

  it('falha ao carregar mais mantém a lista e deixa tentar de novo', async () => {
    definirLargura(1440);
    await abrirOraculo('/oraculo', {
      'GET /v1/conversas': pagina([CONVERSA], 'c1'),
      'GET /v1/conversas?cursor=c1': () => 'sem-rede',
    });
    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais conversas' }));
    expect(await screen.findByText(/Não foi possível falar com a Artemis/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Salário em SP' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Carregar mais conversas' })).toBeTruthy();
  });
});
