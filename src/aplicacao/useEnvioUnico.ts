import { useCallback, useRef, useState } from 'react';

/** Um envio por vez: o segundo clique ou Enter, enquanto o primeiro não volta, não faz nada. */
export function useEnvioUnico() {
  const emCurso = useRef(false);
  const [enviando, setEnviando] = useState(false);

  const enviar = useCallback(async (acao: () => Promise<void>) => {
    if (emCurso.current) return;
    emCurso.current = true;
    setEnviando(true);
    try {
      await acao();
    } finally {
      emCurso.current = false;
      setEnviando(false);
    }
  }, []);

  return { enviando, enviar };
}
