import { useEffect, useRef } from 'react';
import { INTERVALO_MS, PAUSA_MINIMA_MS } from './atualizacao';

/**
 * Chama `atualizar` em intervalo e ao voltar para a aba ou janela, mas só com a aba visível, nunca com outra
 * chamada ainda no ar e não mais de uma vez por `PAUSA_MINIMA_MS`. Erro de quem atualiza fica com ele.
 */
export function useAtualizacaoPeriodica(atualizar: () => Promise<unknown>, ativo: boolean): void {
  const ultima = useRef(atualizar);
  useEffect(() => {
    ultima.current = atualizar;
  });

  useEffect(() => {
    if (!ativo) return;
    let noAr = false;
    let desde = 0;
    const disparar = () => {
      if (document.visibilityState !== 'visible' || noAr || Date.now() - desde < PAUSA_MINIMA_MS) return;
      noAr = true;
      desde = Date.now();
      ultima
        .current()
        .catch(() => {})
        .finally(() => {
          noAr = false;
        });
    };
    const relogio = setInterval(disparar, INTERVALO_MS);
    document.addEventListener('visibilitychange', disparar);
    window.addEventListener('focus', disparar);
    return () => {
      clearInterval(relogio);
      document.removeEventListener('visibilitychange', disparar);
      window.removeEventListener('focus', disparar);
    };
  }, [ativo]);
}
