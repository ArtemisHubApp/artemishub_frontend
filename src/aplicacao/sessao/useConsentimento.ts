import { useEffect, useState } from 'react';
import { usePortaSessao } from './Sessao';

/** Texto do Aviso de Privacidade, que vem da API para ser o mesmo que ela aceita no cadastro. */
export function useConsentimento() {
  const porta = usePortaSessao();
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState<{ tentativa: number; texto?: string }>();

  useEffect(() => {
    const controle = new AbortController();
    const guardar = (texto?: string) => {
      if (!controle.signal.aborted) setResultado({ tentativa, texto });
    };
    porta.textoDoConsentimento(controle.signal).then(guardar, () => guardar());
    return () => controle.abort();
  }, [porta, tentativa]);

  const atual = resultado?.tentativa === tentativa ? resultado : undefined;
  return {
    texto: atual?.texto,
    falhou: atual !== undefined && atual.texto === undefined,
    tentarDeNovo: () => setTentativa((anterior) => anterior + 1),
  };
}
