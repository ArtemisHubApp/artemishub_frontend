const COMUM = 'flex min-h-12 rounded-campo font-bold motion-safe:transition-colors';

const FORMATO = {
  lateral: 'items-center gap-3 px-4 py-3 text-sm',
  inferior: 'min-h-14 flex-col items-center justify-center gap-1 px-0.5 text-sm',
} as const;

/** Classes de um item de navegação (NavLink): aba ativa em item-ativo (vermelho no claro, vinho no escuro), as outras em ameixa. */
export function classesDoItem(formato: keyof typeof FORMATO) {
  return ({ isActive }: { isActive: boolean }): string => {
    const estado = isActive ? 'bg-item-ativo text-texto-sobre-acao' : 'text-marca hover:bg-fundo';
    return `${COMUM} ${FORMATO[formato]} ${estado}`;
  };
}
