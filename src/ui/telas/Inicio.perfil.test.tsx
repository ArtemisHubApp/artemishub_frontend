import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { formatarReais } from '../../dominio/mercado';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { OCUPACAO_NA_API, ROTAS_DO_PERFIL, SEM_DADOS_NA_API } from '../../testes/mercado';
import { abrir } from '../../testes/onboarding';
import { CHEIO, PERFIL_RESOLVIDO } from '../../testes/perfil';
import { responder } from '../../testes/servidorFalso';

const COMPLETO = { ...CHEIO, onboarding: 'concluido' as const };
const ROTA_DAS_OCUPACOES = 'GET /v1/mercado/ocupacoes?termo=Analista+de+dados';
const ROTA_DA_FAIXA = 'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA';
const MERCADO = {
  [ROTA_DAS_OCUPACOES]: ROTAS_DO_PERFIL[ROTA_DAS_OCUPACOES],
  [ROTA_DA_FAIXA]: ROTAS_DO_PERFIL[ROTA_DA_FAIXA],
};

const h1 = (nome: string) => screen.findByRole('heading', { level: 1, name: nome });
const bloco = (titulo: string) =>
  screen.getByRole('heading', { level: 2, name: titulo }).closest('section') as HTMLElement;

describe('Início: seu lugar no mercado', () => {
  it('completo: a mediana e a faixa da primeira ocupação, com a fonte e o link para o Mercado', async () => {
    const { tela } = await abrir('/alvos', COMPLETO, MERCADO);
    await h1('Receber um salário justo');
    await screen.findByText(`${OCUPACAO_NA_API.cbo_nome} na Bahia: a mediana é ${formatarReais(4800)}.`);
    const secao = bloco('Seu lugar no mercado');
    expect(
      within(secao).getByText(/Metade ganha entre R\$\s*3\.900 e R\$\s*6\.200\. Fonte: RAIS Vínculos 2025/),
    ).toBeTruthy();
    expect(within(secao).getByText('Salários & Mercado')).toBeTruthy();
    expect(within(secao).getByRole('link', { name: 'Abrir Salários e Mercado' }).getAttribute('href')).toBe('/mercado');
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });

  it('sem cargo: o convite a dizer cargo e estado, que leva ao Mercado', async () => {
    await abrir('/alvos', { ...COMPLETO, cargo: null });
    await h1('Receber um salário justo');
    const secao = bloco('Seu lugar no mercado');
    expect(
      within(secao).getByText(
        'Diga seu cargo e estado para ver quanto o mercado paga e onde o seu salário fica na faixa.',
      ),
    ).toBeTruthy();
    expect(within(secao).getByRole('link', { name: 'Escolher cargo e estado' }).getAttribute('href')).toBe('/mercado');
  });

  it.each(['A', '   '])('cargo curto ou só de espaços (%j): o convite, sem esqueleto eterno', async (cargo) => {
    await abrir('/alvos', { ...COMPLETO, cargo });
    await h1('Receber um salário justo');
    expect(screen.getByRole('link', { name: 'Escolher cargo e estado' })).toBeTruthy();
    expect(document.querySelector('#titulo-bloco-escuro')?.closest('[aria-busy="true"]')).toBeNull();
  });

  it('sem estado: o mesmo convite', async () => {
    await abrir('/alvos', { ...COMPLETO, uf: null });
    await h1('Receber um salário justo');
    expect(screen.getByRole('link', { name: 'Escolher cargo e estado' })).toBeTruthy();
  });

  it('cargo sem nenhuma ocupação encontrada: o bloco some, sem esqueleto eterno', async () => {
    await abrir('/alvos', COMPLETO, { [ROTA_DAS_OCUPACOES]: responder(200, { ocupacoes: [] }) });
    await h1('Receber um salário justo');
    await new Promise((pronto) => setTimeout(pronto, 500));
    expect(screen.queryByRole('heading', { name: 'Seu lugar no mercado' })).toBeNull();
    expect(screen.queryByText('Salários & Mercado')).toBeNull();
    expect(document.querySelector('[aria-busy="true"]')).toBeNull();
  });

  it('faixa sem dados da RAIS: o bloco não aparece', async () => {
    await abrir('/alvos', COMPLETO, { ...MERCADO, [ROTA_DA_FAIXA]: responder(200, SEM_DADOS_NA_API) });
    await h1('Receber um salário justo');
    await new Promise((pronto) => setTimeout(pronto, 500));
    expect(screen.queryByRole('heading', { name: 'Seu lugar no mercado' })).toBeNull();
  });

  it('falha na busca ou na faixa: o bloco não aparece, nem erro', async () => {
    await abrir('/alvos', COMPLETO, { [ROTA_DAS_OCUPACOES]: responder(500) });
    await h1('Receber um salário justo');
    await new Promise((pronto) => setTimeout(pronto, 500));
    expect(screen.queryByRole('heading', { name: 'Seu lugar no mercado' })).toBeNull();
  });

  it.each(['oportunidade', 'proximo_passo'] as const)(
    'alvo %s: a dica no lugar, sem consultar o mercado',
    async (alvo) => {
      const { servidor } = await abrir('/alvos', { ...COMPLETO, alvo });
      await h1(alvo === 'oportunidade' ? 'Encontrar uma oportunidade' : 'Planejar meu próximo passo');
      expect(screen.getByText('Oráculo de Carreira')).toBeTruthy();
      expect(screen.queryByText('Salários & Mercado')).toBeNull();
      expect(screen.getByRole('link', { name: 'Abrir o Oráculo' }).getAttribute('href')).toBe('/oraculo');
      expect(servidor.pedidos.some((p) => p.rota.includes('/v1/mercado'))).toBe(false);
    },
  );
});

describe('Início: seu ponto de partida', () => {
  it('completo: os quatro dados, o sobretítulo e "Ajustar em Minha conta"', async () => {
    await abrir('/alvos', COMPLETO, MERCADO);
    await h1('Receber um salário justo');
    const secao = bloco('Seu ponto de partida');
    expect(within(secao).getByText('Seu perfil')).toBeTruthy();
    for (const texto of ['Analista de dados', 'Bahia', '1 a 3 anos', 'Graduação concluída']) {
      expect(within(secao).getByText(texto)).toBeTruthy();
    }
    expect(within(secao).getByRole('link', { name: 'Ajustar em Minha conta' }).getAttribute('href')).toBe('/conta');
    expect(within(secao).queryByText(/Falta/)).toBeNull();
  });

  it('sem experiência: "Falta: experiência" e "Completar em Minha conta"', async () => {
    await abrir('/alvos', { ...COMPLETO, experiencia: null }, MERCADO);
    await h1('Receber um salário justo');
    const secao = bloco('Seu ponto de partida');
    expect(within(secao).getByText('Falta: experiência')).toBeTruthy();
    expect(within(secao).getByRole('link', { name: 'Completar em Minha conta' })).toBeTruthy();
    expect(within(secao).queryByText('1 a 3 anos')).toBeNull();
  });

  it('sem cargo nem experiência: "Falta: cargo, experiência"', async () => {
    await abrir('/alvos', { ...COMPLETO, cargo: null, experiencia: null });
    await h1('Receber um salário justo');
    expect(within(bloco('Seu ponto de partida')).getByText('Falta: cargo, experiência')).toBeTruthy();
  });

  it('nada preenchido: o bloco não aparece e o convite a recomeçar faz o papel', async () => {
    await abrir('/alvos', { ...PERFIL_RESOLVIDO, alvo: 'valor', onboarding: 'dispensado' });
    await h1('Receber um salário justo');
    expect(screen.queryByRole('heading', { name: 'Seu ponto de partida' })).toBeNull();
    expect(await screen.findByRole('link', { name: /Complete seu perfil/ })).toBeTruthy();
  });
});
