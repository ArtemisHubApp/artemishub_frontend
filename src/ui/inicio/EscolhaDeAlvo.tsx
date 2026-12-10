import { useState } from 'react';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { ALVOS, type Alvo, type Perfil } from '../../dominio/perfil';
import { Aviso } from '../componentes/Aviso';
import { TituloDeSecao } from '../componentes/TituloDeSecao';

export const AVISO_DE_FALHA = 'Não deu para salvar. Tente de novo.';

interface Props {
  perfil: Perfil;
  /** Depois de gravar o alvo (ou de ela escolher o que já tem). */
  aoEscolher: () => void;
}

/** Os três alvos como botões. Escolher grava o perfil inteiro com o novo `alvo`. */
export function EscolhaDeAlvo({ perfil, aoEscolher }: Props) {
  const { salvar } = usePerfilDaConta();
  const [gravando, setGravando] = useState<Alvo | null>(null);
  const [falhou, setFalhou] = useState(false);

  async function escolher(alvo: Alvo) {
    if (alvo === perfil.alvo) return aoEscolher();
    setFalhou(false);
    setGravando(alvo);
    try {
      await salvar({ ...perfil, alvo });
      aoEscolher();
    } catch {
      setFalhou(true);
    } finally {
      setGravando(null);
    }
  }

  return (
    <>
      <TituloDeSecao titulo="Qual é o seu próximo alvo hoje?" />
      <ul className="grid w-full gap-3 sm:grid-cols-3">
        {ALVOS.map((alvo) => (
          <li key={alvo.codigo} className="flex">
            <button
              type="button"
              disabled={gravando !== null}
              onClick={() => void escolher(alvo.codigo)}
              className="flex min-h-12 w-full flex-col items-start gap-2 rounded-cartao border border-borda bg-superficie p-5 text-left shadow-cartao ring-1 ring-inset ring-borda-peca enabled:hover:bg-superficie-suave disabled:opacity-60"
            >
              <span aria-hidden="true" className="font-titulo text-3xl text-titulo">
                {alvo.numeral}
              </span>
              <span className="font-bold text-marca">{alvo.rotulo}</span>
              <span className="text-texto-suave">{alvo.descricao}</span>
            </button>
          </li>
        ))}
      </ul>
      {falhou && <Aviso variante="erro">{AVISO_DE_FALHA}</Aviso>}
    </>
  );
}
