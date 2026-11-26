import { useEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router';

/** Não repete o nome: "Rede Artemis" já diz que é o Artemis. */
function tituloDaPagina(titulo: string): string {
  if (!titulo) return 'Artemis';
  return titulo.includes('Artemis') ? titulo : `${titulo} · Artemis`;
}

/**
 * Título da aba do navegador ("<tela> · Artemis") e, ao trocar de tela (não ao abrir o app), foco no
 * h1 do conteúdo, para o leitor de tela anunciar a tela nova.
 */
export function useTrocaDeTela(titulo: string, conteudo: RefObject<HTMLElement | null>): void {
  const { pathname } = useLocation();
  const caminhoAnterior = useRef(pathname);

  useEffect(() => {
    document.title = tituloDaPagina(titulo);
  }, [titulo]);

  useEffect(() => {
    if (caminhoAnterior.current === pathname) return;
    caminhoAnterior.current = pathname;
    const destino = conteudo.current?.querySelector<HTMLElement>('h1') ?? conteudo.current;
    destino?.focus();
  }, [pathname, conteudo]);
}
