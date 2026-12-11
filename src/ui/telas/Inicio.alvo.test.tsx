import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { abrir } from '../../testes/onboarding';
import { CHEIO, PERFIL_RESOLVIDO, SALVAR_PERFIL } from '../../testes/perfil';
import { etapaNaApi, gravarEtapa, plano, VER_PLANO } from '../../testes/plano';
import { adiado, responder, semSessao, USUARIA } from '../../testes/servidorFalso';

const AVISO = 'Não deu para salvar. Tente de novo.';
const COM_ALVO = { ...CHEIO, onboarding: 'concluido' as const, alvo: 'valor' as const };
const SEM_ALVO = { ...CHEIO, onboarding: 'concluido' as const, alvo: null };

const h1 = (nome: string) => screen.findByRole('heading', { level: 1, name: nome });
const concluir = (titulo: string) => userEvent.click(screen.getByRole('button', { name: `Concluí: ${titulo}` }));
const roadmap = () => screen.getByRole('list', { name: 'Etapas do roadmap' });

describe('Início sem alvo', () => {
  it('pede o alvo; escolher grava o perfil inteiro com o alvo e mostra o roadmap', async () => {
    const { servidor } = await abrir('/alvos', SEM_ALVO);
    await h1('Qual é o seu próximo alvo hoje?');
    expect(within(screen.getByRole('main')).getAllByRole('button')).toHaveLength(3);
    await userEvent.click(screen.getByRole('button', { name: /Receber um salário justo/ }));
    await h1('Receber um salário justo');
    expect(screen.getByRole('heading', { level: 2, name: 'Da pesquisa à negociação' })).toBeTruthy();
    const salvou = servidor.pedidos.filter((p) => p.rota === SALVAR_PERFIL).at(-1);
    expect(salvou?.corpo).toEqual({ ...SEM_ALVO, alvo: 'valor' });
  });

  it('se o PUT do perfil falha, continua na escolha e anuncia o erro', async () => {
    await abrir('/alvos', SEM_ALVO, { [SALVAR_PERFIL]: responder(500) });
    await h1('Qual é o seu próximo alvo hoje?');
    await userEvent.click(screen.getByRole('button', { name: /Receber um salário justo/ }));
    expect((await screen.findByRole('alert')).textContent).toBe(AVISO);
    expect(screen.getByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' })).toBeTruthy();
  });

  it('axe sem violações', async () => {
    const { tela } = await abrir('/alvos', SEM_ALVO);
    await h1('Qual é o seu próximo alvo hoje?');
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });
});

describe('Início com alvo', () => {
  it('com a faixa concluída: a atual é a segunda, com o link da ação e a contagem', async () => {
    await abrir('/alvos', COM_ALVO, { [VER_PLANO]: responder(200, plano(etapaNaApi('valor', 'faixa', 'concluida'))) });
    await h1('Receber um salário justo');
    expect(screen.getByText('1 de 3 etapas feitas')).toBeTruthy();
    const itens = within(roadmap()).getAllByRole('listitem');
    expect(within(itens[0] as HTMLElement).getByText('Concluído')).toBeTruthy();
    expect(screen.getAllByRole('link', { name: 'Juntar argumentos' }).length).toBeGreaterThan(0);
    expect(screen.queryByRole('link', { name: 'Ver minha faixa' })).toBeNull();
  });

  it('"Concluí" grava e avança a atual; "Desfazer" volta para em andamento', async () => {
    const { servidor } = await abrir('/alvos', COM_ALVO, {
      [gravarEtapa('valor', 'faixa')]: responder(200, etapaNaApi('valor', 'faixa', 'concluida')),
      [gravarEtapa('valor', 'argumentos')]: responder(200, etapaNaApi('valor', 'argumentos', 'em_andamento')),
    });
    await h1('Receber um salário justo');
    await concluir('Ver sua faixa salarial');
    await waitFor(() => expect(screen.getAllByRole('link', { name: 'Juntar argumentos' }).length).toBeGreaterThan(0));
    expect(servidor.pedidos.at(-1)).toEqual({ rota: gravarEtapa('valor', 'faixa'), corpo: { estado: 'concluida' } });
    await userEvent.click(screen.getByRole('button', { name: 'Desfazer: Ver sua faixa salarial' }));
    expect(servidor.pedidos.at(-1)).toEqual({ rota: gravarEtapa('valor', 'faixa'), corpo: { estado: 'em_andamento' } });
    expect(screen.getAllByRole('link', { name: 'Ver minha faixa' }).length).toBeGreaterThan(0);
    expect(screen.getByText('Em andamento')).toBeTruthy();
  });

  it('abrir a ação grava em_andamento só a partir de nao_iniciada', async () => {
    const { servidor } = await abrir('/alvos', COM_ALVO, {
      [gravarEtapa('valor', 'faixa')]: responder(200, etapaNaApi('valor', 'faixa', 'em_andamento')),
    });
    await h1('Receber um salário justo');
    await userEvent.click(screen.getAllByRole('link', { name: 'Ver minha faixa' })[0] as HTMLElement);
    await screen.findByRole('heading', { level: 1, name: 'Seu valor, com dados' });
    expect(servidor.pedidos.filter((p) => p.rota === gravarEtapa('valor', 'faixa'))).toEqual([
      { rota: gravarEtapa('valor', 'faixa'), corpo: { estado: 'em_andamento' } },
    ]);
  });

  it('com a etapa já em andamento, abrir a ação não grava nada', async () => {
    const { servidor } = await abrir('/alvos', COM_ALVO, {
      [VER_PLANO]: responder(200, plano(etapaNaApi('valor', 'faixa', 'em_andamento'))),
    });
    await h1('Receber um salário justo');
    await userEvent.click(screen.getAllByRole('link', { name: 'Ver minha faixa' })[0] as HTMLElement);
    await screen.findByRole('heading', { level: 1, name: 'Seu valor, com dados' });
    expect(servidor.pedidos.some((p) => p.rota.startsWith('PUT /v1/plano'))).toBe(false);
  });

  it('PUT da etapa falhando: a etapa volta e o aviso aparece', async () => {
    await abrir('/alvos', COM_ALVO, { [gravarEtapa('valor', 'faixa')]: responder(500) });
    await h1('Receber um salário justo');
    await concluir('Ver sua faixa salarial');
    expect((await screen.findByRole('alert')).textContent).toBe(AVISO);
    expect(screen.getByRole('button', { name: 'Concluí: Ver sua faixa salarial' })).toBeTruthy();
    expect(screen.getByText('0 de 3 etapas feitas')).toBeTruthy();
  });

  it('dois cliques rápidos em etapas diferentes, o primeiro PUT falhando: só a etapa que falhou volta', async () => {
    const primeira = adiado();
    await abrir('/alvos', COM_ALVO, {
      [gravarEtapa('valor', 'faixa')]: () => primeira.promessa,
      [gravarEtapa('valor', 'argumentos')]: responder(200, etapaNaApi('valor', 'argumentos', 'concluida')),
    });
    await h1('Receber um salário justo');
    await concluir('Ver sua faixa salarial');
    await concluir('Juntar seus argumentos');
    primeira.resolver({ status: 500 });
    await screen.findByRole('alert');
    expect(screen.getByRole('button', { name: 'Concluí: Ver sua faixa salarial' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Desfazer: Juntar seus argumentos' })).toBeTruthy();
  });

  it('401 no PUT da etapa: sem o aviso de salvar (o caminho das outras telas)', async () => {
    await abrir('/alvos', COM_ALVO, { [gravarEtapa('valor', 'faixa')]: semSessao });
    await h1('Receber um salário justo');
    await concluir('Ver sua faixa salarial');
    await new Promise((pronto) => setTimeout(pronto, 50));
    expect(screen.queryByText(AVISO)).toBeNull();
  });

  it('"Trocar alvo" volta à escolha; trocar de alvo e voltar mantém o progresso guardado', async () => {
    const { servidor } = await abrir('/alvos', COM_ALVO, {
      [VER_PLANO]: responder(200, plano(etapaNaApi('valor', 'faixa', 'concluida'))),
    });
    await h1('Receber um salário justo');
    await userEvent.click(screen.getByRole('button', { name: 'Trocar alvo' }));
    await h1('Qual é o seu próximo alvo hoje?');
    await userEvent.click(screen.getByRole('button', { name: /Encontrar uma oportunidade/ }));
    await h1('Encontrar uma oportunidade');
    expect(screen.getByText('0 de 3 etapas feitas')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Trocar alvo' }));
    await userEvent.click(screen.getByRole('button', { name: /Receber um salário justo/ }));
    await h1('Receber um salário justo');
    expect(screen.getByText('1 de 3 etapas feitas')).toBeTruthy();
    expect(servidor.pedidos.filter((p) => p.rota === SALVAR_PERFIL)).toHaveLength(2);
  });

  it('três concluídas: convite a um alvo novo e "Tudo feito"', async () => {
    await abrir('/alvos', COM_ALVO, {
      [VER_PLANO]: responder(
        200,
        plano(
          etapaNaApi('valor', 'faixa', 'concluida'),
          etapaNaApi('valor', 'argumentos', 'concluida'),
          etapaNaApi('valor', 'treino', 'concluida'),
        ),
      ),
    });
    await h1('Receber um salário justo');
    expect(screen.getByText('Roadmap concluído. Hora de um alvo novo?')).toBeTruthy();
    expect(screen.getByText('Tudo feito')).toBeTruthy();
  });

  it('falha ao carregar o plano: falha de conexão com "Tentar de novo", nunca o roadmap todo como não iniciado', async () => {
    await abrir('/alvos', COM_ALVO, { [VER_PLANO]: responder(500) });
    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
    expect(screen.queryByRole('list', { name: 'Etapas do roadmap' })).toBeNull();
  });

  it('o estado de cada etapa está no texto e axe não acusa nada', async () => {
    const { tela } = await abrir('/alvos', COM_ALVO, {
      [VER_PLANO]: responder(
        200,
        plano(etapaNaApi('valor', 'faixa', 'concluida'), etapaNaApi('valor', 'argumentos', 'em_andamento')),
      ),
    });
    await h1('Receber um salário justo');
    const itens = within(roadmap()).getAllByRole('listitem');
    expect(itens[0]?.textContent).toContain('Concluído');
    expect(itens[1]?.textContent).toContain('Em andamento');
    expect(await violacoesDeAcessibilidade(tela.container)).toEqual([]);
  });

  it('o perfil vazio (alvo nulo) não vira roadmap', async () => {
    await abrir('/alvos', PERFIL_RESOLVIDO);
    await h1('Qual é o seu próximo alvo hoje?');
    expect(screen.queryByRole('list', { name: 'Etapas do roadmap' })).toBeNull();
  });

  it('conta trocada em outra aba: "Concluí" não grava na conta errada', async () => {
    let doCookie = USUARIA;
    const { servidor } = await abrir('/alvos', COM_ALVO, { 'GET /v1/conta': () => ({ status: 200, corpo: doCookie }) });
    await h1('Receber um salário justo');
    doCookie = { ...USUARIA, id: '22222222-2222-4222-8222-222222222222', nome: 'Outra' };
    await concluir('Ver sua faixa salarial');
    await new Promise((pronto) => setTimeout(pronto, 50));
    expect(servidor.pedidos.some((p) => p.rota.startsWith('PUT /v1/plano'))).toBe(false);
  });

  it('o foco vai ao título ao trocar de alvo e ao escolher um', async () => {
    await abrir('/alvos', COM_ALVO);
    await h1('Receber um salário justo');
    await userEvent.click(screen.getByRole('button', { name: 'Trocar alvo' }));
    const escolha = await h1('Qual é o seu próximo alvo hoje?');
    await waitFor(() => expect(document.activeElement).toBe(escolha));
    await userEvent.click(screen.getByRole('button', { name: /Encontrar uma oportunidade/ }));
    const novo = await h1('Encontrar uma oportunidade');
    await waitFor(() => expect(document.activeElement).toBe(novo));
  });
});
