import type { ReactNode } from 'react';

/** Uma entrada do catálogo: `nome` é o nome do arquivo em src/ui/componentes, sem extensão. */
export interface ExemploDoCatalogo {
  nome: string;
  descricao: string;
  exemplo: ReactNode;
}
