import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { abrirFormularioDeEntrar } from '../../testes/entrada';
import { montar } from '../../testes/montar';
import { naApi, PERFIL_NOVO, PERFIL_RESOLVIDO, VER_PERFIL } from '../../testes/perfil';
import { conta, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

const inicio = () => screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' });
const boasVindas = () => screen.findByRole('heading', { level: 1, name: /Boas-vindas|Oi, Juliana/ });

async function entrar() {
  const usuaria = userEvent.setup();
  await abrirFormularioDeEntrar();
  await usuaria.type(await screen.findByLabelText('E-mail'), USUARIA.email);
  await usuaria.type(screen.getByLabelText('Senha'), 'senha-segura');
  await usuaria.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('guarda do onboarding', () => {
  it('primeiro acesso leva às boas-vindas', async () => {
    servidorFalso({ 'GET /v1/conta': conta(), [VER_PERFIL]: responder(200, naApi(PERFIL_NOVO, null)) });
    montar('/alvos');
    expect(await boasVindas()).toBeTruthy();
  });

  it.each(['concluido', 'dispensado'] as const)('com o onboarding %s, fica no Início', async (onboarding) => {
    servidorFalso({
      'GET /v1/conta': conta(),
      [VER_PERFIL]: responder(200, naApi({ ...PERFIL_RESOLVIDO, onboarding })),
    });
    montar('/alvos');
    expect(await inicio()).toBeTruthy();
    await new Promise((pronto) => setTimeout(pronto, 50));
    expect(screen.queryByRole('heading', { name: /Boas-vindas|Oi, Juliana/ })).toBeNull();
  });

  it('falha ao ler o perfil mostra a falha de conexão, sem abrir o onboarding', async () => {
    servidorFalso({ 'GET /v1/conta': conta(), [VER_PERFIL]: responder(503, { detail: 'x' }) });
    montar('/alvos');
    expect(await screen.findByText('Não foi possível carregar o seu início.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeTruthy();
    await new Promise((pronto) => setTimeout(pronto, 50));
    expect(screen.queryByRole('heading', { name: /Boas-vindas|Oi, Juliana/ })).toBeNull();
  });

  it('redireciona uma vez só por sessão, mesmo se gravar falhar', async () => {
    servidorFalso({
      'GET /v1/conta': conta(),
      [VER_PERFIL]: responder(200, naApi(PERFIL_NOVO, null)),
      'PUT /v1/perfil': responder(503, { detail: 'x' }),
    });
    const tela = montar('/alvos');
    await boasVindas();
    tela.ir('/alvos');
    expect(await inicio()).toBeTruthy();
    tela.ir('/conta');
    expect(await screen.findByRole('heading', { level: 1, name: 'Minha conta' })).toBeTruthy();
  });

  it('quem pediu um destino no login chega nele', async () => {
    const servidor = servidorFalso({
      'GET /v1/conta': semSessao,
      [VER_PERFIL]: responder(200, naApi(PERFIL_NOVO, null)),
      'POST /v1/auth/login': () => {
        servidor.rotas['GET /v1/conta'] = conta();
        return { status: 200, corpo: { token: 't', tipo: 'bearer' } };
      },
    });
    montar('/entrar', { voltarPara: '/conta' });
    await entrar();
    expect(await screen.findByRole('heading', { level: 1, name: 'Minha conta' })).toBeTruthy();
    await new Promise((pronto) => setTimeout(pronto, 50));
    expect(screen.queryByRole('heading', { name: /Boas-vindas|Oi, Juliana/ })).toBeNull();
  });

  it('sessão vencida no meio: ao entrar de novo, dispensado não redireciona', async () => {
    const servidor = servidorFalso({
      'GET /v1/conta': semSessao,
      [VER_PERFIL]: responder(200, naApi({ ...PERFIL_NOVO, onboarding: 'dispensado' })),
      'POST /v1/auth/login': () => {
        servidor.rotas['GET /v1/conta'] = conta();
        return { status: 200, corpo: { token: 't', tipo: 'bearer' } };
      },
    });
    montar('/entrar');
    await entrar();
    expect(await inicio()).toBeTruthy();
    await waitFor(() => expect(servidor.quantos(VER_PERFIL)).toBeGreaterThan(0));
    await new Promise((pronto) => setTimeout(pronto, 50));
    expect(screen.queryByRole('heading', { name: /Boas-vindas|Oi, Juliana/ })).toBeNull();
  });
});
