import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { abrir, clicar, pergunta } from '../../testes/onboarding';
import {
  APAGAR_IMPACTO,
  APAGAR_PERFIL,
  CHEIO,
  impactoNaApi,
  IMPACTO_VAZIO_NA_API,
  VER_IMPACTO,
} from '../../testes/perfil';
import { responder } from '../../testes/servidorFalso';

const bloco = (nome: string) =>
  screen.findByRole('heading', { level: 2, name: nome }).then((h) => h.parentElement as HTMLElement);

describe('Minha conta: perfil e dados de impacto', () => {
  it('mostra cada resposta com "Alterar"; a sem resposta mostra "Sem resposta" e "Responder", com volta à conta', async () => {
    await abrir('/conta', { ...CHEIO, formacao: null });
    const perfil = await bloco('Seu perfil');
    await within(perfil).findByText('Dados e IA · Analista de dados');
    expect(within(perfil).getByText('Sem resposta')).toBeTruthy();
    expect(within(perfil).queryByRole('link', { name: 'Alterar formação' })).toBeNull();
    expect(within(perfil).getByRole('link', { name: 'Alterar estado' })).toBeTruthy();
    expect(within(perfil).getByRole('link', { name: 'Responder formação' }).getAttribute('href')).toBe(
      '/boas-vindas?pergunta=2&voltar=conta',
    );
    await userEvent.click(within(perfil).getByRole('link', { name: 'Responder formação' }));
    await pergunta('Qual é a sua formação?');
  });

  it('apagar respostas pede confirmação, envia DELETE e mostra tudo sem resposta', async () => {
    const { servidor } = await abrir('/conta', CHEIO);
    const perfil = await bloco('Seu perfil');
    await within(perfil).findByText('Bahia');
    await clicar('Apagar respostas');
    expect(
      screen.getByText(
        'Apagar suas respostas? A Artemis volta a recomendar sem conhecer seu momento. Você pode responder de novo quando quiser.',
      ),
    ).toBeTruthy();
    await userEvent.click(within(perfil).getByRole('button', { name: 'Apagar' }));
    await waitFor(() => expect(within(perfil).getAllByText('Sem resposta')).toHaveLength(6));
    expect(servidor.quantos(APAGAR_PERFIL)).toBe(1);
  });

  it('dados compartilhados: data por extenso, o que marcou e retirar', async () => {
    const { servidor } = await abrir('/conta', CHEIO, {
      [VER_IMPACTO]: responder(200, impactoNaApi({ cor_raca: 'parda' })),
      [APAGAR_IMPACTO]: () => {
        servidor.rotas[VER_IMPACTO] = responder(200, IMPACTO_VAZIO_NA_API);
        return { status: 204 };
      },
    });
    const impacto = await bloco('Dados de impacto');
    expect(await within(impacto).findByText('Compartilhados, sem seu nome, em 3 de dezembro de 2026.')).toBeTruthy();
    expect(within(impacto).getByText('Parda')).toBeTruthy();
    await clicar('Apagar e retirar autorização');
    await userEvent.click(within(impacto).getByRole('button', { name: 'Apagar' }));
    expect(await within(impacto).findByText('Não compartilhados')).toBeTruthy();
    expect(within(impacto).getByRole('link', { name: 'Responder dados de impacto' }).getAttribute('href')).toBe(
      '/boas-vindas?pergunta=7&voltar=conta',
    );
  });

  it('falha ao ler o perfil fica só no bloco', async () => {
    await abrir('/conta', CHEIO, { 'GET /v1/perfil': responder(503, { detail: 'x' }) });
    expect(await screen.findByText('Não foi possível abrir seu perfil agora.')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Sua conta' })).toBeTruthy();
  });

  it('sem violações de acessibilidade', async () => {
    const { tela } = await abrir('/conta', CHEIO);
    await screen.findByText('Bahia');
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });
});
