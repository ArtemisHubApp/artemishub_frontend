import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { OUTRA } from '../../testes/conversas';
import { abrir, clicar, pergunta } from '../../testes/onboarding';
import { PERFIL_NOVO, SALVAR_PERFIL } from '../../testes/perfil';
import { conta, responder, semSessao } from '../../testes/servidorFalso';

const DISPENSADO = { ...PERFIL_NOVO, onboarding: 'dispensado' as const };

describe('onboarding: falhas', () => {
  it('503 ao salvar mantém a resposta marcada e oferece tentar de novo', async () => {
    const { servidor } = await abrir('/boas-vindas', DISPENSADO);
    await pergunta('O que você está fazendo hoje?');
    servidor.rotas[SALVAR_PERFIL] = responder(503, { detail: 'x' });
    await userEvent.click(screen.getByRole('checkbox', { name: 'Estudo' }));
    await clicar('Continuar');
    expect(await screen.findByText('Não foi possível salvar sua resposta agora. Ela continua marcada.')).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Estudo' }).checked).toBe(true);
    expect(screen.getByRole('heading', { level: 1, name: 'O que você está fazendo hoje?' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
  });

  it('401 ao salvar leva a Entrar', async () => {
    const { servidor } = await abrir('/boas-vindas', DISPENSADO);
    await pergunta('O que você está fazendo hoje?');
    servidor.rotas[SALVAR_PERFIL] = semSessao;
    servidor.rotas['GET /v1/conta'] = semSessao;
    await userEvent.click(screen.getByRole('checkbox', { name: 'Estudo' }));
    await clicar('Continuar');
    expect(await screen.findByLabelText('E-mail')).toBeTruthy();
  });

  it('conta trocada em outra aba: avisa e não grava na conta nova', async () => {
    const { servidor } = await abrir('/boas-vindas', DISPENSADO);
    await pergunta('O que você está fazendo hoje?');
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Estudo' }));
    await clicar('Continuar');
    expect(await screen.findByText(/A conta aberta neste navegador mudou/)).toBeTruthy();
    expect(servidor.quantos(SALVAR_PERFIL)).toBe(0);
  });

  it('falha ao ler o perfil mostra tentar de novo', async () => {
    await abrir('/boas-vindas', DISPENSADO, { 'GET /v1/perfil': responder(503, { detail: 'x' }) });
    expect(await screen.findByText('Não foi possível abrir suas respostas agora.')).toBeTruthy();
  });

  it.each(['?pergunta=0', '?pergunta=9', '?pergunta=1e3', '?pergunta=abc&voltar=https://x.example.com'])(
    'parâmetro hostil %s abre no começo, sem erro',
    async (busca) => {
      await abrir(`/boas-vindas${busca}`, DISPENSADO);
      await pergunta('O que você está fazendo hoje?');
    },
  );
});
