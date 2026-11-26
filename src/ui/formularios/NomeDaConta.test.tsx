import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { PortaSessao } from '../../aplicacao/sessao/PortaSessao';
import { SessaoProvider } from '../../aplicacao/sessao/Sessao';
import { USUARIA } from '../../testes/servidorFalso';
import { NomeDaConta } from './NomeDaConta';

const porta: PortaSessao = {
  obterUsuaria: () => new Promise(() => {}),
  entrar: vi.fn(),
  sair: vi.fn(),
  cadastrar: vi.fn(),
  renomear: vi.fn(),
  textoDoConsentimento: vi.fn(),
  aoExpirar: () => () => {},
};

function comNome(nome: string) {
  return (
    <SessaoProvider porta={porta}>
      <NomeDaConta usuaria={{ ...USUARIA, nome }} />
    </SessaoProvider>
  );
}

const campo = () => screen.getByLabelText<HTMLInputElement>('Como você quer ser chamada?');

describe('NomeDaConta', () => {
  it('o campo acompanha o nome da conta até ela digitar; depois, nada o sobrescreve', async () => {
    const { rerender } = render(comNome('Juliana'));
    await userEvent.click(screen.getByRole('button', { name: 'Editar nome' }));
    rerender(comNome('Bia'));
    expect(campo().value).toBe('Bia');
    await userEvent.type(campo(), 'na');
    rerender(comNome('Carla'));
    expect(campo().value).toBe('Biana');
  });
});
