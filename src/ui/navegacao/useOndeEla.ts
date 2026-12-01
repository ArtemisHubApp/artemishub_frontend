import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/**
 * Para saber, quando a API responde, se ela ainda está numa dessas telas. Chame num componente acima
 * das rotas, que não sai quando a tela troca.
 */
export function useOndeEla(): (telas: readonly string[]) => boolean {
  const { pathname } = useLocation();
  const caminho = useRef(pathname);
  useEffect(() => {
    caminho.current = pathname;
  }, [pathname]);
  return useCallback((telas: readonly string[]) => telas.includes(caminho.current), []);
}
