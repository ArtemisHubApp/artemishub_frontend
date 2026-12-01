import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { OUTRA } from '../../testes/conversas';
import { montar } from '../../testes/montar';
import { adiado, conta, responder, semSessao, servidorFalso, USUARIA } from '../../testes/servidorFalso';

async function abrirConta() {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), 'POST /v1/auth/sair': responder(204) });
  const tela = montar('/conta');
  await screen.findByRole('heading', { level: 1, name: 'Minha conta' });
  return { ...tela, servidor };
}

const sair = () => userEvent.click(screen.getByRole('button', { name: 'Sair' }));
const entrar = () => screen.getByRole('button', { name: 'Entrar' });

describe('Sair e Entrar', () => {
  it('com o cookie de outra conta, Sair não derruba a outra: mostra a conta de agora', async () => {
    const { servidor } = await abrirConta();
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    await sair();
    expect(await screen.findByText(/A conta aberta neste navegador mudou.*Nada foi gravado/)).toBeTruthy();
    expect(servidor.quantos('POST /v1/auth/sair')).toBe(0);
    expect(screen.getByText(OUTRA.email)).toBeTruthy();
    expect(screen.queryByText(/Você continua conectada/)).toBeNull();
  });

  it('sem conseguir conferir a conta, o pedido de sair segue', async () => {
    const { servidor } = await abrirConta();
    servidor.rotas['GET /v1/conta'] = () => 'sem-rede';
    await sair();
    expect(await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' })).toBeTruthy();
    expect(servidor.quantos('POST /v1/auth/sair')).toBe(1);
  });

  it('Entrar pedido enquanto a troca de nome não volta é atendido depois dela', async () => {
    const { servidor, porta } = await abrirConta();
    const troca = adiado();
    servidor.rotas['PATCH /v1/conta'] = () => troca.promessa;
    const usuaria = userEvent.setup();
    await usuaria.click(screen.getByRole('button', { name: 'Editar nome' }));
    await usuaria.clear(screen.getByLabelText('Como você quer ser chamada?'));
    await usuaria.type(screen.getByLabelText('Como você quer ser chamada?'), 'Ju');
    await usuaria.click(screen.getByRole('button', { name: 'Salvar nome' }));
    // A sessão vence por outra rota com a troca ainda no ar.
    servidor.rotas['GET /v1/conta'] = semSessao;
    await act(async () => {
      await porta.obterUsuaria();
    });

    servidor.rotas['POST /v1/auth/login'] = () => {
      servidor.rotas['GET /v1/conta'] = conta(USUARIA);
      return { status: 200, corpo: {} };
    };
    await usuaria.type(screen.getByLabelText('E-mail'), USUARIA.email);
    await usuaria.type(screen.getByLabelText('Senha'), 'senha-segura');
    await usuaria.click(entrar());
    expect(entrar().getAttribute('aria-busy')).toBe('true');
    expect(servidor.quantos('POST /v1/auth/login')).toBe(0);
    await act(async () => troca.resolver({ status: 200, corpo: { ...USUARIA, nome: 'Ju' } }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Minha conta' })).toBeTruthy();
    expect(servidor.quantos('POST /v1/auth/login')).toBe(1);
  });
});
