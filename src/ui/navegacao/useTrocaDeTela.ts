import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/** Não repete o nome: "Rede Artemis" já diz que é o Artemis. */
function tituloDaPagina(titulo: string): string {
  if (!titulo) return 'Artemis';
  return titulo.includes('Artemis') ? titulo : `${titulo} · Artemis`;
}

/** Foco no título da tela (ou no conteúdo, se não houver), quando o elemento focado some. */
export function focarTela(): void {
  const destino = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main');
  destino?.focus();
}

/**
 * Título da aba do navegador ("<tela> · Artemis") e, ao trocar de tela (não ao abrir o app), foco no
 * h1 do conteúdo, para o leitor de tela anunciar a tela nova.
 */
export function useTrocaDeTela(titulo: string): void {
  const { pathname } = useLocation();
  const caminhoAnterior = useRef(pathname);

  useEffect(() => {
    document.title = tituloDaPagina(titulo);
  }, [titulo]);

  useEffect(() => {
    if (caminhoAnterior.current === pathname) return;
    caminhoAnterior.current = pathname;
    focarTela();
  }, [pathname]);
}
