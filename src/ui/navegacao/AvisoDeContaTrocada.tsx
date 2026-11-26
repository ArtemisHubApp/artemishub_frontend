import { useEffect, useRef } from 'react';
import { Aviso } from '../componentes/Aviso';

/** A sessão do navegador passou para outra conta; a tela já mostra a de agora. */
export function AvisoDeContaTrocada() {
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => aviso.current?.focus(), []);
  return (
    <div className="pb-5">
      <Aviso variante="erro" ref={aviso}>
        A conta aberta neste navegador mudou, provavelmente em outra aba. Esta é a conta de agora: confira o nome.
      </Aviso>
    </div>
  );
}
