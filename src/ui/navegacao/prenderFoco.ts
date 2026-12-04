import type { KeyboardEvent } from 'react';

const FOCAVEIS =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/**
 * Para o `onKeyDown` do Tab de uma folha ou diálogo que cobre a tela: o Tab dá a volta dentro dele, em vez de ir
 * para a página escondida atrás.
 */
export function prenderFoco(evento: KeyboardEvent<HTMLElement>) {
  const focaveis = Array.from(evento.currentTarget.querySelectorAll<HTMLElement>(FOCAVEIS));
  const primeiro = focaveis[0];
  const ultimo = focaveis[focaveis.length - 1];
  if (!primeiro || !ultimo) return;
  const destino = evento.shiftKey
    ? document.activeElement === primeiro && ultimo
    : document.activeElement === ultimo && primeiro;
  if (!destino) return;
  evento.preventDefault();
  destino.focus();
}
