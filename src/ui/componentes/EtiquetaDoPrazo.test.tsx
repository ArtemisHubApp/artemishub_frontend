import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EtiquetaDoPrazo } from './EtiquetaDoPrazo';

describe('EtiquetaDoPrazo', () => {
  it('urgente é de ação; o resto, neutro, e branco sobre um cartão colorido', () => {
    const { rerender } = render(<EtiquetaDoPrazo prazo={{ urgente: true, texto: 'Fecha amanhã' }} />);
    expect(screen.getByText('Fecha amanhã').className).toContain('bg-acao');
    rerender(<EtiquetaDoPrazo prazo={{ urgente: false, texto: 'Inscrições até 20 dez' }} />);
    expect(screen.getByText('Inscrições até 20 dez').className).toContain('bg-fundo');
    rerender(<EtiquetaDoPrazo prazo={{ urgente: false, texto: 'Inscrições até 20 dez' }} sobreCor />);
    expect(screen.getByText('Inscrições até 20 dez').className).toContain('bg-superficie');
  });

  it('a etiqueta neutra leva a borda das peças (só aparece no escuro)', () => {
    render(<EtiquetaDoPrazo prazo={{ urgente: false, texto: 'Inscrições até 20 dez' }} />);
    expect(screen.getByText('Inscrições até 20 dez').className).toContain('ring-1 ring-inset ring-borda-peca');
  });
});
