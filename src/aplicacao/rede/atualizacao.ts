/** De quanto em quanto tempo a Rede se relê sozinha, com a aba visível. */
export const INTERVALO_MS = 30_000;

/** Voltar à aba dispara `visibilitychange` e `focus` quase juntos: só o primeiro conta. */
export const PAUSA_MINIMA_MS = 1_000;
