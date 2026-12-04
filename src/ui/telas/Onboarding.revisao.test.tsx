import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { abrir, clicar, pergunta } from '../../testes/onboarding';
import { APAGAR_IMPACTO, CHEIO, impactoNaApi, PERFIL_NOVO, SALVAR_PERFIL, VER_IMPACTO } from '../../testes/perfil';
import { adiado, responder, type RespostaFalsa } from '../../testes/servidorFalso';

const corpos = (servidor: { pedidos: { rota: string; corpo: unknown }[] }) =>
  servidor.pedidos
    .filter((pedido) => pedido.rota === SALVAR_PERFIL)
    .map((pedido) => pedido.corpo as Record<string, unknown>);

describe('onboarding: correções da revisão final', () => {
  it('em Alterar de Minha conta, limpar a resposta e Salvar grava a resposta vazia', async () => {
    const { servidor, guardado } = await abrir('/boas-vindas?pergunta=1&voltar=conta', CHEIO);
    await pergunta('O que você está fazendo hoje?');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Estudo' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Trabalho com carteira assinada' }));
    await clicar('Salvar');
    await pergunta('Minha conta');
    expect(corpos(servidor).at(-1)?.situacao).toEqual([]);
    expect(guardado().situacao).toEqual([]);
  });

  it('Terminar depois não leva a resposta da tela sem Continuar', async () => {
    const { servidor } = await abrir('/boas-vindas?pergunta=3', { ...PERFIL_NOVO, onboarding: 'dispensado' });
    await pergunta('Em que parte de STEM você está, ou quer estar?');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Dados e IA' }));
    await clicar('Terminar depois');
    await pergunta('Qual é o seu próximo alvo hoje?');
    expect(corpos(servidor).at(-1)?.areas).toEqual([]);
  });

  it('Continuar leva só a pergunta da tela, não a de um passo deixado com Voltar', async () => {
    const { servidor } = await abrir('/boas-vindas?pergunta=2', { ...PERFIL_NOVO, onboarding: 'dispensado' });
    await pergunta('Qual é a sua formação?');
    await userEvent.click(screen.getByRole('radio', { name: 'Mestrado' }));
    await clicar('Voltar');
    await pergunta('O que você está fazendo hoje?');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Estudo' }));
    await clicar('Continuar');
    await pergunta('Qual é a sua formação?');
    expect(corpos(servidor).at(-1)).toMatchObject({ situacao: ['estudo'], formacao: null });
  });

  it('a primeira resposta espera a gravação do "dispensado" e não é apagada por ela', async () => {
    const espera = adiado<RespostaFalsa>();
    const { servidor, guardado } = await abrir('/boas-vindas');
    const original = servidor.rotas[SALVAR_PERFIL];
    if (!original) throw new Error('Falta a rota');
    let primeira = true;
    // Como no servidor de verdade, o pedido é aplicado quando chega; o primeiro chega atrasado.
    servidor.rotas[SALVAR_PERFIL] = async () => {
      if (primeira) {
        primeira = false;
        const corpo = servidor.pedidos.length - 1;
        await espera.promessa;
        servidor.pedidos.push(servidor.pedidos[corpo] as { rota: string; corpo: unknown });
      }
      return original();
    };
    await pergunta('Oi, Juliana.');
    await clicar('Começar');
    await pergunta('O que você está fazendo hoje?');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Estudo' }));
    await clicar('Continuar');
    espera.resolver({ status: 200 });
    await pergunta('Qual é a sua formação?');
    expect(guardado().situacao).toEqual(['estudo']);
  });

  it('apagar respostas mostra tudo sem resposta mesmo se a releitura falhar', async () => {
    const { servidor } = await abrir('/conta', CHEIO);
    const perfil = (await screen.findByRole('heading', { level: 2, name: 'Seu perfil' })).parentElement as HTMLElement;
    await within(perfil).findByText('Bahia');
    servidor.rotas['GET /v1/perfil'] = responder(503, { detail: 'x' });
    await clicar('Apagar respostas');
    await userEvent.click(within(perfil).getByRole('button', { name: 'Apagar' }));
    await waitFor(() => expect(within(perfil).getAllByText('Sem resposta')).toHaveLength(6));
  });

  it('retirar os dados de impacto mostra "Não compartilhados" mesmo se a releitura falhar', async () => {
    const { servidor } = await abrir('/conta', CHEIO, {
      [VER_IMPACTO]: responder(200, impactoNaApi({ cor_raca: 'parda' })),
      [APAGAR_IMPACTO]: () => {
        servidor.rotas[VER_IMPACTO] = responder(503, { detail: 'x' });
        return { status: 204 };
      },
    });
    const impacto = (await screen.findByRole('heading', { level: 2, name: 'Dados de impacto' }))
      .parentElement as HTMLElement;
    await within(impacto).findByText('Parda');
    await clicar('Apagar e retirar autorização');
    await userEvent.click(within(impacto).getByRole('button', { name: 'Apagar' }));
    expect(await within(impacto).findByText('Não compartilhados')).toBeTruthy();
    expect(within(impacto).queryByText('Parda')).toBeNull();
  });
});
