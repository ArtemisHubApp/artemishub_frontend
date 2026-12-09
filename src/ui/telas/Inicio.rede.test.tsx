import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { abrir } from '../../testes/onboarding';
import { CHEIO } from '../../testes/perfil';
import { DA_ANA, DA_BIA, pagina, publicacaoNaApi } from '../../testes/rede';
import { adiado, responder } from '../../testes/servidorFalso';

const COM = { ...CHEIO, onboarding: 'concluido' as const };
const rede = (tema: string) => `GET /v1/rede/publicacoes?tema=${tema}`;
const CARREIRA = rede('carreira');
const h1 = (nome: string) => screen.findByRole('heading', { level: 1, name: nome });
const blocoDaRede = () =>
  screen.getByRole('heading', { level: 2, name: /Quem já|Conecte-se/ }).closest('section') as HTMLElement;

describe('Início: Rede Artemis', () => {
  it.each([
    ['valor', 'carreira', 'Receber um salário justo', 'Quem já negociou', 'Ler na Rede Artemis'],
    ['oportunidade', 'mentoria', 'Encontrar uma oportunidade', 'Quem já achou uma bolsa', 'Ler na Rede Artemis'],
    ['proximo_passo', 'trocas', 'Planejar meu próximo passo', 'Quem já mudou de área', 'Ver as respostas na Rede'],
  ] as const)('alvo %s pede o tema %s e mostra "%s"', async (alvo, tema, titulo, tituloDoBloco, link) => {
    const { servidor } = await abrir(
      '/alvos',
      { ...COM, alvo },
      {
        // O feed demora um pouco: o título do bloco aparece antes do link, e o teste espera por ele.
        [rede(tema)]: async () => {
          await new Promise((resolver) => setTimeout(resolver, 100));
          return { status: 200, corpo: pagina([publicacaoNaApi({ tema })]) };
        },
      },
    );
    await h1(titulo);
    await screen.findByRole('heading', { level: 2, name: tituloDoBloco });
    expect(servidor.pedidos.some((p) => p.rota === rede(tema))).toBe(true);
    const ligacao = await screen.findByRole('link', { name: link });
    const secao = blocoDaRede();
    expect(secao.contains(ligacao)).toBe(true);
    expect(ligacao.getAttribute('href')).toBe('/rede');
    expect(within(secao).getByText('Rede Artemis')).toBeTruthy();
  });

  it('com publicação: inicial, apelido, área, tema, texto, curtidas e comentários', async () => {
    const { tela } = await abrir('/alvos', COM, { [CARREIRA]: responder(200, pagina([DA_ANA, DA_BIA])) });
    await h1('Receber um salário justo');
    await screen.findByRole('heading', { level: 2, name: 'Quem já negociou' });
    const secao = blocoDaRede();
    expect(within(secao).getByText('A')).toBeTruthy();
    expect(within(secao).getByText('Ana')).toBeTruthy();
    expect(within(secao).getByText('Dados e IA')).toBeTruthy();
    expect(within(secao).getByText('Carreira')).toBeTruthy();
    expect(within(secao).getByText(/Consegui um reajuste/)).toBeTruthy();
    expect(within(secao).getByText('12 curtidas · 2 comentários')).toBeTruthy();
    expect(within(secao).queryByText(/Bia/)).toBeNull();
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });

  it('1 curtida e 1 comentário ficam no singular', async () => {
    await abrir('/alvos', COM, {
      [CARREIRA]: responder(200, pagina([publicacaoNaApi({ curtidas: 1, comentarios: 1 })])),
    });
    await h1('Receber um salário justo');
    expect(await screen.findByText('1 curtida · 1 comentário')).toBeTruthy();
  });

  it('o bloco é só leitura: sem botão de curtir nem de comentar', async () => {
    await abrir('/alvos', COM, { [CARREIRA]: responder(200, pagina([DA_ANA])) });
    await h1('Receber um salário justo');
    await screen.findByRole('heading', { level: 2, name: 'Quem já negociou' });
    expect(within(blocoDaRede()).queryByRole('button')).toBeNull();
  });

  it('lista vazia vira o convite do alvo, sem dizer que a Rede está vazia', async () => {
    const { tela } = await abrir('/alvos', COM, { [CARREIRA]: responder(200, pagina([])) });
    await h1('Receber um salário justo');
    await screen.findByRole('heading', { level: 2, name: 'Conecte-se com mulheres de STEM' });
    const secao = blocoDaRede();
    expect(
      within(secao).getByText(
        'Pergunte na Rede Artemis como outras mulheres negociaram o salário. Quem já passou por isso costuma responder.',
      ),
    ).toBeTruthy();
    expect(within(secao).getByRole('link', { name: 'Fazer uma pergunta na Rede' }).getAttribute('href')).toBe('/rede');
    expect(secao.textContent).not.toMatch(/vazi|nenhuma publica/i);
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });

  it('falha na listagem também mostra o convite, e o resto do Início segue de pé', async () => {
    await abrir('/alvos', COM, { [CARREIRA]: responder(500) });
    await h1('Receber um salário justo');
    expect(await screen.findByRole('heading', { level: 2, name: 'Conecte-se com mulheres de STEM' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Da pesquisa à negociação' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('o link leva à Rede', async () => {
    await abrir('/alvos', COM, {
      [CARREIRA]: responder(200, pagina([DA_ANA])),
      'GET /v1/rede/publicacoes': responder(200, pagina([])),
    });
    await h1('Receber um salário justo');
    await userEvent.click(await screen.findByRole('link', { name: 'Ler na Rede Artemis' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Juntas, a gente vai mais longe' })).toBeTruthy();
  });

  it('trocar de alvo com a resposta do primeiro pendente: vale a do novo alvo', async () => {
    const lenta = adiado();
    await abrir('/alvos', COM, {
      [CARREIRA]: () => lenta.promessa,
      [rede('mentoria')]: responder(200, pagina([publicacaoNaApi({ tema: 'mentoria', texto: 'Texto da mentoria.' })])),
    });
    await h1('Receber um salário justo');
    await userEvent.click(screen.getByRole('button', { name: 'Trocar alvo' }));
    await userEvent.click(screen.getByRole('button', { name: /Encontrar uma oportunidade/ }));
    await screen.findByRole('heading', { level: 2, name: 'Quem já achou uma bolsa' });
    lenta.resolver({ status: 200, corpo: pagina([DA_ANA]) });
    await new Promise((pronto) => setTimeout(pronto, 50));
    expect(screen.getByText('Texto da mentoria.')).toBeTruthy();
    expect(screen.queryByText(/Consegui um reajuste/)).toBeNull();
  });
});

describe('Início: sobretítulos dos blocos', () => {
  it('valor: "Salários & Mercado", "Rede Artemis" e "Seu perfil", em caixa alta', async () => {
    await abrir('/alvos', { ...COM, cargo: null }, { [CARREIRA]: responder(200, pagina([DA_ANA])) });
    await h1('Receber um salário justo');
    await screen.findByRole('heading', { level: 2, name: 'Quem já negociou' });
    for (const texto of ['Salários & Mercado', 'Rede Artemis', 'Seu perfil']) {
      const el = screen.getAllByText(texto).find((e) => e.tagName === 'P');
      expect(el, texto).toBeTruthy();
      expect((el as Element).className).toContain('uppercase');
    }
  });

  it('oportunidade: "Oráculo de Carreira" no bloco escuro', async () => {
    await abrir('/alvos', { ...COM, alvo: 'oportunidade' });
    await h1('Encontrar uma oportunidade');
    expect(screen.getByText('Oráculo de Carreira')).toBeTruthy();
  });
});
