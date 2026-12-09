import { useEffect, useRef, useState } from 'react';
import { ehCampoEditavel, FECHADO, medirTeclado, type Referencia, type Teclado } from './teclado';

/** O teclado virtual do celular, pela janela visual. Sem ela (navegador antigo), fica sempre fechado. */
export function useTeclado(): Teclado {
  const [teclado, setTeclado] = useState<Teclado>(FECHADO);
  const referencia = useRef<Referencia | undefined>(undefined);

  useEffect(() => {
    const janela = window.visualViewport;
    if (!janela) return;
    function medir() {
      if (!janela) return;
      const medida = medirTeclado(
        {
          largura: janela.width,
          alturaDaJanela: window.innerHeight,
          alturaVisual: janela.height,
          topoVisual: janela.offsetTop,
          escala: janela.scale,
          editando: ehCampoEditavel(document.activeElement),
        },
        referencia.current,
      );
      referencia.current = medida.referencia;
      setTeclado((antes) =>
        antes.aberto === medida.aberto && antes.sobreposicao === medida.sobreposicao
          ? antes
          : { aberto: medida.aberto, sobreposicao: medida.sobreposicao },
      );
    }
    medir();
    janela.addEventListener('resize', medir);
    janela.addEventListener('scroll', medir);
    document.addEventListener('focusin', medir);
    document.addEventListener('focusout', medir);
    return () => {
      janela.removeEventListener('resize', medir);
      janela.removeEventListener('scroll', medir);
      document.removeEventListener('focusin', medir);
      document.removeEventListener('focusout', medir);
    };
  }, []);

  return teclado;
}
