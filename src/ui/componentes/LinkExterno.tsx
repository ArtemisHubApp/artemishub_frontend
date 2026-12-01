import type { ReactNode } from 'react';

/** Link para fora do app, escrito por quem conversa: abre em outra aba, sem entregar a janela nem a origem. */
export function LinkExterno({ endereco, children }: { endereco: string; children: ReactNode }) {
  return (
    // scroll-mb: com o foco, o link não fica atrás do campo de pergunta fixo.
    <a href={endereco} target="_blank" rel="noopener noreferrer" className="scroll-mb-64 underline underline-offset-4">
      {children}
    </a>
  );
}
