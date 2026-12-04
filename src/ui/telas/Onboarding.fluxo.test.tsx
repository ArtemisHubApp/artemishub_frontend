import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { abrir, botao, clicar, pergunta } from '../../testes/onboarding';
import { CHEIO, PERFIL_NOVO, SALVAR_PERFIL } from '../../testes/perfil';
import { adiado, type RespostaFalsa } from '../../testes/servidorFalso';

const inicio = () => pergunta('Qual é o seu próximo alvo hoje?');
const corpos = (servidor: { pedidos: { rota: string; corpo: unknown }[] }) =>
  servidor.pedidos
    .filter((pedido) => pedido.rota === SALVAR_PERFIL)
    .map((pedido) => pedido.corpo as Record<string, unknown>);

describe('onboarding: fluxo', () => {
  it('abrir grava dispensado; Começar mostra a pergunta 1 com o foco no título', async () => {
    const { servidor } = await abrir();
    await pergunta('Oi, Juliana.');
    await waitFor(() => expect(document.title).toBe('Boas-vindas · Artemis'));
    await waitFor(() => expect(corpos(servidor).at(-1)?.onboarding).toBe('dispensado'));
    await clicar('Começar');
    const titulo = await pergunta('O que você está fazendo hoje?');
    expect(document.activeElement).toBe(titulo);
    expect(document.title).toBe('Pergunta 1 de 6 · Artemis');
    expect(screen.getByText('Pergunta 1 de 6')).toBeTruthy();
  });

  it('Continuar grava e só então avança; toque duplo envia um pedido só', async () => {
    const { servidor } = await abrir();
    await pergunta('Oi, Juliana.');
    await clicar('Começar');
    await pergunta('O que você está fazendo hoje?');
    await waitFor(() => expect(servidor.quantos(SALVAR_PERFIL)).toBe(1));
    const espera = adiado<RespostaFalsa>();
    const original = servidor.rotas[SALVAR_PERFIL];
    if (!original) throw new Error('Falta a rota de salvar');
    servidor.rotas[SALVAR_PERFIL] = async () => {
      await espera.promessa;
      return original();
    };
    await userEvent.click(screen.getByRole('checkbox', { name: 'Estudo' }));
    await userEvent.dblClick(botao('Continuar'));
    expect(screen.getByRole('heading', { level: 1, name: 'O que você está fazendo hoje?' })).toBeTruthy();
    espera.resolver({ status: 200 });
    await pergunta('Qual é a sua formação?');
    expect(servidor.quantos(SALVAR_PERFIL)).toBe(2);
    expect(corpos(servidor).at(-1)?.situacao).toEqual(['estudo']);
  });

  it('sem resposta, o botão diz "Pular esta pergunta" e avança sem gravar', async () => {
    const { servidor } = await abrir('/boas-vindas', { ...PERFIL_NOVO, onboarding: 'dispensado' });
    await pergunta('O que você está fazendo hoje?');
    await clicar('Pular esta pergunta');
    await pergunta('Qual é a sua formação?');
    expect(servidor.quantos(SALVAR_PERFIL)).toBe(0);
  });

  it('área: a quarta caixa desabilita e o cargo sugere ocupações', async () => {
    await abrir('/boas-vindas?pergunta=3');
    await pergunta('Em que parte de STEM você está, ou quer estar?');
    for (const area of ['Dados e IA', 'Engenharias', 'Produto e design']) {
      await userEvent.click(screen.getByRole('checkbox', { name: area }));
    }
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Desenvolvimento de software' }).disabled).toBe(true);
    expect(screen.getByText('Até três. Desmarque uma para trocar.')).toBeTruthy();
    await userEvent.type(screen.getByLabelText('Cargo atual ou que você busca (opcional)'), 'anali');
    await clicar('Analista de dados');
    expect(screen.getByLabelText<HTMLInputElement>('Cargo atual ou que você busca (opcional)').value).toBe(
      'Analista de dados',
    );
  });

  it('estado tem 28 opções além de "Escolha o estado"', async () => {
    await abrir('/boas-vindas?pergunta=5');
    await pergunta('Em que estado você mora?');
    expect(screen.getAllByRole('option')).toHaveLength(29);
  });

  it('alvo anuncia a escolha; Quase lá leva ao extra; pular leva ao resumo; concluir grava e vai ao Início', async () => {
    const { servidor } = await abrir('/boas-vindas', { ...CHEIO, alvo: null, onboarding: 'dispensado' });
    await pergunta('Qual é o seu alvo agora?');
    await userEvent.click(screen.getByRole('radio', { name: /Receber um salário justo/ }));
    expect(await screen.findByText('Alvo definido. O início vai abrir com o seu lugar no mercado.')).toBeTruthy();
    await clicar('Quase lá');
    await pergunta('Quer ajudar a medir a desigualdade em STEM?');
    await clicar('Pular esta parte');
    await pergunta('Seu ponto de partida, Juliana.');
    expect(screen.getByText('Não compartilhadas')).toBeTruthy();
    await clicar('Alterar formação');
    await pergunta('Qual é a sua formação?');
    await clicar('Salvar e voltar ao resumo');
    await pergunta('Seu ponto de partida, Juliana.');
    await clicar('Ir para Meus Alvos');
    await pergunta('Receber um salário justo');
    expect(corpos(servidor).at(-1)?.onboarding).toBe('concluido');
  });

  it('Terminar depois grava dispensado e volta ao Início; reabrir começa na primeira sem resposta', async () => {
    const { servidor, tela } = await abrir('/boas-vindas', {
      ...PERFIL_NOVO,
      situacao: ['estudo'],
      formacao: 'tecnico',
    });
    await pergunta('Oi, Juliana.');
    await clicar('Começar');
    await pergunta('O que você está fazendo hoje?');
    await clicar('Terminar depois');
    await inicio();
    expect(corpos(servidor).at(-1)?.onboarding).toBe('dispensado');
    tela.ir('/boas-vindas');
    await pergunta('Em que parte de STEM você está, ou quer estar?');
  });

  it('?pergunta=2&voltar=conta mostra só a pergunta 2 e volta à conta ao salvar ou voltar', async () => {
    const { tela } = await abrir('/boas-vindas?pergunta=2&voltar=conta', CHEIO);
    await pergunta('Qual é a sua formação?');
    expect(screen.queryByRole('button', { name: 'Terminar depois' })).toBeNull();
    await clicar('Salvar');
    await pergunta('Minha conta');
    tela.ir('/boas-vindas?pergunta=2&voltar=conta');
    await pergunta('Qual é a sua formação?');
    await clicar('Voltar');
    await pergunta('Minha conta');
  });

  it('outra aba concluiu: o backend devolve concluido e a tela segue', async () => {
    const { servidor } = await abrir('/boas-vindas?pergunta=3', { ...PERFIL_NOVO, onboarding: 'concluido' });
    await pergunta('Em que parte de STEM você está, ou quer estar?');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Dados e IA' }));
    await clicar('Continuar');
    await pergunta('Há quanto tempo você trabalha na área?');
    expect(corpos(servidor).at(-1)?.onboarding).toBe('concluido');
  });

  it.each([
    ['/boas-vindas', 'Oi, Juliana.'],
    ['/boas-vindas?pergunta=1', 'O que você está fazendo hoje?'],
    ['/boas-vindas?pergunta=3', 'Em que parte de STEM você está, ou quer estar?'],
    ['/boas-vindas?pergunta=5', 'Em que estado você mora?'],
    ['/boas-vindas?pergunta=6', 'Qual é o seu alvo agora?'],
  ])('sem violações de acessibilidade em %s', async (caminho, titulo) => {
    const { tela } = await abrir(caminho);
    await pergunta(titulo);
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });
});
