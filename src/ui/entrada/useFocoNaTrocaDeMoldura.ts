import { useLayoutEffect, useRef, type FocusEvent } from 'react';

const FOCAVEIS = 'input, button, a[href], [tabindex]';

/**
 * Quando a largura cruza o `lg`, o formulário troca de moldura e é remontado, e o foco cairia no `body`.
 * Guarda a posição do controle focado entre os focáveis de `raiz` e, depois da troca, devolve o foco a ele.
 * Só devolve se o foco estava no formulário e não foi parar em outro lugar.
 */
export function useFocoNaTrocaDeMoldura(moldura: unknown) {
  const raiz = useRef<HTMLDivElement>(null);
  const posicao = useRef<number | null>(null);

  useLayoutEffect(() => {
    const ativo = document.activeElement;
    if (posicao.current === null || (ativo && ativo !== document.body)) return;
    const focaveis = raiz.current?.querySelectorAll<HTMLElement>(FOCAVEIS);
    focaveis?.item(posicao.current)?.focus();
  }, [moldura]);

  function aoFocar(evento: FocusEvent<HTMLElement>) {
    const focaveis = Array.from(raiz.current?.querySelectorAll(FOCAVEIS) ?? []);
    const indice = focaveis.indexOf(evento.target);
    posicao.current = indice >= 0 ? indice : null;
  }

  function aoDesfocar(evento: FocusEvent<HTMLElement>) {
    // O React não vê o blur de quem saiu do DOM: este é o foco indo de fato para fora do formulário.
    if (!raiz.current?.contains(evento.relatedTarget)) posicao.current = null;
  }

  return { raiz, aoFocar, aoDesfocar };
}
