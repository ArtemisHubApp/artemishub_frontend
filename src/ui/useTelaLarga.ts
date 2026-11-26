import { useSyncExternalStore } from 'react';

/** A partir desta largura, menu lateral; abaixo, navegação inferior. Igual a --breakpoint-lg. */
const TELA_LARGA = '(min-width: 1024px)';

function assinar(avisar: () => void): () => void {
  const consulta = window.matchMedia(TELA_LARGA);
  consulta.addEventListener('change', avisar);
  return () => consulta.removeEventListener('change', avisar);
}

function telaLargaAgora(): boolean {
  return window.matchMedia(TELA_LARGA).matches;
}

export function useTelaLarga(): boolean {
  return useSyncExternalStore(assinar, telaLargaAgora);
}
