import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { abrir, botao, clicar, pergunta } from '../../testes/onboarding';
import { CHEIO, impactoNaApi, SALVAR_IMPACTO, TEXTO_DA_AUTORIZACAO, VER_IMPACTO } from '../../testes/perfil';
import { responder } from '../../testes/servidorFalso';

const EXTRA = '/boas-vindas?pergunta=7';
const titulo = () => pergunta('Quer ajudar a medir a desigualdade em STEM?');

describe('onboarding: tela extra', () => {
  it('mostra o texto da autorização vindo da API e as respostas já guardadas', async () => {
    await abrir(EXTRA, CHEIO, { [VER_IMPACTO]: responder(200, impactoNaApi({ cor_raca: 'parda' })) });
    await titulo();
    expect(await screen.findByText(TEXTO_DA_AUTORIZACAO)).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Parda' }).checked).toBe(true);
  });

  it('compartilhar só com resposta e autorização; envia a versão do GET e o resumo diz Compartilhadas', async () => {
    const { servidor } = await abrir(
      '/boas-vindas',
      { ...CHEIO, onboarding: 'dispensado', alvo: null },
      {
        [SALVAR_IMPACTO]: responder(200, impactoNaApi({ genero: 'outra' })),
      },
    );
    await pergunta('Qual é o seu alvo agora?');
    await userEvent.click(screen.getByRole('radio', { name: /Encontrar uma oportunidade/ }));
    await clicar('Quase lá');
    await titulo();
    await screen.findByText(TEXTO_DA_AUTORIZACAO);
    const compartilhar = botao('Compartilhar e continuar') as HTMLButtonElement;
    expect(compartilhar.disabled).toBe(true);
    expect(compartilhar.getAttribute('aria-describedby')).toBe('falta-aceite');
    expect(screen.getByText('Para compartilhar, responda ao menos uma e marque a autorização.')).toBeTruthy();
    await userEvent.click(screen.getByRole('radio', { name: 'Outra' }));
    expect(compartilhar.disabled).toBe(true);
    await userEvent.click(screen.getByRole('checkbox', { name: TEXTO_DA_AUTORIZACAO }));
    expect(compartilhar.disabled).toBe(false);
    await userEvent.click(compartilhar);
    await pergunta('Seu ponto de partida, Juliana.');
    expect(screen.getByText('Compartilhadas')).toBeTruthy();
    expect(servidor.pedidos.find((pedido) => pedido.rota === SALVAR_IMPACTO)?.corpo).toEqual({
      faixa_idade: null,
      cor_raca: null,
      genero: 'outra',
      consentimento_versao: '2026-12-03',
    });
    const outros = servidor.pedidos.filter((pedido) => !pedido.rota.includes('dados-de-impacto'));
    expect(JSON.stringify(outros)).not.toMatch(/cor_raca|genero|faixa_idade|outra"/);
  });

  it('409 de consentimento relê, desmarca a autorização e avisa', async () => {
    const { servidor } = await abrir(EXTRA, CHEIO, {
      [SALVAR_IMPACTO]: responder(409, { detail: 'x', codigo: 'consentimento_desatualizado' }),
    });
    await titulo();
    await screen.findByText(TEXTO_DA_AUTORIZACAO);
    await userEvent.click(screen.getByRole('radio', { name: 'Preta' }));
    await userEvent.click(screen.getByRole('checkbox', { name: TEXTO_DA_AUTORIZACAO }));
    await clicar('Compartilhar e continuar');
    expect(await screen.findByText('O texto da autorização mudou. Leia de novo para compartilhar.')).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: TEXTO_DA_AUTORIZACAO }).checked).toBe(false);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Preta' }).checked).toBe(true);
    await waitFor(() => expect(servidor.quantos(VER_IMPACTO)).toBeGreaterThanOrEqual(2));
  });

  it('pular não envia nada', async () => {
    const { servidor } = await abrir(EXTRA, CHEIO);
    await titulo();
    await screen.findByText(TEXTO_DA_AUTORIZACAO);
    await clicar('Pular esta parte');
    expect(servidor.quantos(SALVAR_IMPACTO)).toBe(0);
  });

  it('sem violações de acessibilidade', async () => {
    const { tela } = await abrir(EXTRA, CHEIO);
    await titulo();
    await screen.findByText(TEXTO_DA_AUTORIZACAO);
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });
});
