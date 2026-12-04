import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { definirLargura } from '../../testes/largura';
import { abrir } from '../../testes/onboarding';
import { CHEIO } from '../../testes/perfil';
import { etapaNaApi, gravarEtapa, plano, VER_PLANO } from '../../testes/plano';
import { responder } from '../../testes/servidorFalso';

const COM_ALVO = { ...CHEIO, onboarding: 'concluido' as const, alvo: 'valor' as const };
const menu = () => screen.getByRole('navigation', { name: 'Navegação principal' });

describe('cartão do alvo no menu lateral', () => {
  it('1440 px: "Alvo ativo", o título do alvo e "1 de 3"; concluir no Início muda para "2 de 3"', async () => {
    definirLargura(1440);
    await abrir('/alvos', COM_ALVO, {
      [VER_PLANO]: responder(200, plano(etapaNaApi('valor', 'faixa', 'concluida'))),
      [gravarEtapa('valor', 'argumentos')]: responder(200, etapaNaApi('valor', 'argumentos', 'concluida')),
    });
    await screen.findByRole('heading', { level: 1, name: 'Receber um salário justo' });
    const cartao = within(menu());
    expect(cartao.getByText('Alvo ativo')).toBeTruthy();
    expect(cartao.getByText('Receber um salário justo')).toBeTruthy();
    expect(cartao.getByText('1 de 3')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Concluí: Juntar seus argumentos' }));
    await waitFor(() => expect(within(menu()).getByText('2 de 3')).toBeTruthy());
  });

  it('sem alvo, o cartão não aparece', async () => {
    definirLargura(1440);
    await abrir('/alvos', { ...COM_ALVO, alvo: null });
    await screen.findByRole('heading', { level: 1, name: 'Qual é o seu próximo alvo hoje?' });
    expect(within(menu()).queryByText('Alvo ativo')).toBeNull();
  });

  it('no celular (375 px) não aparece', async () => {
    definirLargura(375);
    await abrir('/alvos', COM_ALVO);
    await screen.findByRole('heading', { level: 1, name: 'Receber um salário justo' });
    expect(screen.queryByText('Alvo ativo')).toBeNull();
  });

  it('enquanto o plano não chega, não mostra "0 de 3" falso', async () => {
    definirLargura(1440);
    await abrir('/alvos', COM_ALVO, { [VER_PLANO]: responder(500) });
    await screen.findByRole('button', { name: 'Tentar de novo' });
    expect(within(menu()).queryByText('Alvo ativo')).toBeNull();
  });
});
