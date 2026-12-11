import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { FiltroSuspenso } from './FiltroSuspenso';

const MODELOS = [
  { valor: 'remoto', rotulo: 'Remoto' },
  { valor: 'hibrido', rotulo: 'Híbrido' },
  { valor: 'presencial', rotulo: 'Presencial' },
];

function Filtro({ unico = false, inicial = [] as string[] }) {
  const [escolhidos, setEscolhidos] = useState(inicial);
  return (
    <>
      <FiltroSuspenso rotulo="Modelo" opcoes={MODELOS} escolhidos={escolhidos} unico={unico} aoMudar={setEscolhidos} />
      <p data-testid="escolhidos">{escolhidos.join(',')}</p>
      <button type="button">Fora</button>
    </>
  );
}

const gatilho = () => screen.getByRole('button', { name: /^Modelo/ });
const caixa = () => screen.getByRole('group', { name: 'Modelo' });
const escolhidos = () => screen.getByTestId('escolhidos').textContent;

describe('FiltroSuspenso', () => {
  it('abre e fecha pelo botão, com aria-expanded, aria-haspopup e aria-controls', async () => {
    render(<Filtro />);
    expect(gatilho().getAttribute('aria-haspopup')).toBe('true');
    expect(gatilho().getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('group', { name: 'Modelo' })).toBeNull();
    await userEvent.click(gatilho());
    expect(gatilho().getAttribute('aria-expanded')).toBe('true');
    expect(gatilho().getAttribute('aria-controls')).toBe(caixa().id);
    await userEvent.click(gatilho());
    expect(screen.queryByRole('group', { name: 'Modelo' })).toBeNull();
  });

  it('escolha múltipla: liga as opções em pílulas e conta no botão', async () => {
    render(<Filtro />);
    expect(gatilho().textContent).toBe('Modelo');
    await userEvent.click(gatilho());
    await userEvent.click(within(caixa()).getByRole('button', { name: 'Remoto' }));
    await userEvent.click(within(caixa()).getByRole('button', { name: 'Híbrido' }));
    expect(escolhidos()).toBe('remoto,hibrido');
    expect(within(caixa()).getByRole('button', { name: 'Remoto' }).getAttribute('aria-pressed')).toBe('true');
    expect(gatilho().textContent).toBe('Modelo (2)');
    expect(gatilho().className).toContain('bg-superficie-suave');
    expect(gatilho().className).toContain('border-marca');
    await userEvent.click(within(caixa()).getByRole('button', { name: 'Remoto' }));
    expect(escolhidos()).toBe('hibrido');
  });

  it('escolha única: a nova troca a anterior, e clicar de novo desliga', async () => {
    render(<Filtro unico />);
    await userEvent.click(gatilho());
    await userEvent.click(within(caixa()).getByRole('button', { name: 'Remoto' }));
    await userEvent.click(within(caixa()).getByRole('button', { name: 'Presencial' }));
    expect(escolhidos()).toBe('presencial');
    await userEvent.click(within(caixa()).getByRole('button', { name: 'Presencial' }));
    expect(escolhidos()).toBe('');
  });

  it('"Limpar" tira todas as escolhas', async () => {
    render(<Filtro inicial={['remoto', 'presencial']} />);
    expect(gatilho().textContent).toBe('Modelo (2)');
    await userEvent.click(gatilho());
    await userEvent.click(within(caixa()).getByRole('button', { name: 'Limpar' }));
    expect(escolhidos()).toBe('');
    expect(gatilho().textContent).toBe('Modelo');
  });

  it('Esc fecha e devolve o foco ao botão', async () => {
    render(<Filtro />);
    await userEvent.click(gatilho());
    await userEvent.click(within(caixa()).getByRole('button', { name: 'Remoto' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('group', { name: 'Modelo' })).toBeNull();
    expect(document.activeElement).toBe(gatilho());
  });

  it('clique fora fecha', async () => {
    render(<Filtro />);
    await userEvent.click(gatilho());
    await userEvent.click(screen.getByRole('button', { name: 'Fora' }));
    expect(screen.queryByRole('group', { name: 'Modelo' })).toBeNull();
  });

  it('com seções, mostra cada grupo com o nome dele, conta o total e abre alinhado à direita', async () => {
    function ComSecoes() {
      const [escolhidos, setEscolhidos] = useState<string[]>(['pago']);
      return (
        <FiltroSuspenso
          rotulo="Filtros"
          alinhar="direita"
          secoes={[
            {
              rotulo: 'Preço',
              opcoes: [
                { valor: 'gratuito', rotulo: 'Gratuito' },
                { valor: 'pago', rotulo: 'Pago' },
              ],
            },
            { rotulo: 'Formato', opcoes: MODELOS },
          ]}
          escolhidos={escolhidos}
          aoMudar={setEscolhidos}
        />
      );
    }
    render(<ComSecoes />);
    await userEvent.click(screen.getByRole('button', { name: 'Filtros (1)' }));
    const filtros = screen.getByRole('group', { name: 'Filtros' });
    expect(filtros.className).toContain('right-0');
    await userEvent.click(
      within(within(filtros).getByRole('group', { name: 'Formato' })).getByRole('button', { name: 'Remoto' }),
    );
    expect(screen.getByRole('button', { name: 'Filtros (2)' })).toBeTruthy();
    expect(
      within(within(filtros).getByRole('group', { name: 'Preço' }))
        .getByRole('button', { name: 'Pago' })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });
});
