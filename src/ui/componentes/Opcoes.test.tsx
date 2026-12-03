import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { AREAS, FORMACOES, type Area, type Formacao } from '../../dominio/perfil';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { Opcoes } from './Opcoes';

function Varias({ aoMudar }: { aoMudar?: (novas: Area[]) => void }) {
  const [selecionadas, setSelecionadas] = useState<Area[]>([]);
  return (
    <Opcoes
      legenda="Sua área"
      dica="Até três."
      opcoes={AREAS}
      selecionadas={selecionadas}
      multipla
      maximo={3}
      nome="areas"
      aoMudar={(novas) => {
        setSelecionadas(novas);
        aoMudar?.(novas);
      }}
    />
  );
}

function Uma() {
  const [selecionadas, setSelecionadas] = useState<Formacao[]>([]);
  return (
    <Opcoes
      legenda="Formação"
      opcoes={FORMACOES}
      selecionadas={selecionadas}
      multipla={false}
      nome="formacao"
      aoMudar={setSelecionadas}
    />
  );
}

describe('Opcoes', () => {
  it('com três marcadas, as outras ficam desabilitadas; desmarcar reabilita; a ordem é a das opções', async () => {
    const recebidas: Area[][] = [];
    render(<Varias aoMudar={(novas) => recebidas.push(novas)} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Engenharias' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Dados e IA' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Desenvolvimento de software' }));
    expect(recebidas.at(-1)).toEqual(['software', 'dados_ia', 'engenharias']);
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Produto e design' }).disabled).toBe(true);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Dados e IA' }));
    expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Produto e design' }).disabled).toBe(false);
  });

  it('a legenda dá nome ao grupo e as setas movem a escolha única', async () => {
    render(<Uma />);
    expect(screen.getByRole('group', { name: 'Formação' })).toBeTruthy();
    await userEvent.click(screen.getByRole('radio', { name: 'Ensino médio' }));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Curso técnico' }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Ensino médio' }).checked).toBe(false);
  });

  it('sem violações de acessibilidade', async () => {
    const { container } = render(
      <>
        <Varias />
        <Uma />
      </>,
    );
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });
});
