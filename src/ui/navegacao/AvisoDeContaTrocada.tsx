import { useEffect, useRef } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { Aviso } from '../componentes/Aviso';

const O_QUE_HOUVE = {
  semGravar: 'Nada foi gravado. Esta é a conta de agora.',
  talvezGravado: 'A troca de nome pode ter sido gravada: confira o nome desta conta, que é a de agora.',
  perguntaTalvezGravada: 'Sua última pergunta pode ter sido gravada na conta anterior. Esta é a conta de agora.',
  curriculoTalvezGravado: 'A mudança no seu currículo pode ter sido gravada na conta anterior. Esta é a conta de agora.',
} as const;

/** A sessão do navegador passou para outra conta; a tela já mostra a de agora. */
export function AvisoDeContaTrocada() {
  const { contaTrocada } = useSessao();
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => aviso.current?.focus(), [contaTrocada]);
  if (!contaTrocada) return null;
  return (
    <div className="pb-5">
      <Aviso variante="erro" ref={aviso}>
        {`A conta aberta neste navegador mudou, provavelmente em outra aba. ${O_QUE_HOUVE[contaTrocada]}`}
      </Aviso>
    </div>
  );
}
