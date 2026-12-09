import { useCallback, useEffect, useRef, useState } from 'react';
import type { Comentario } from '../../dominio/rede';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { usePortaRede } from './RedeProvider';
import { naoExisteMais } from './useFeed';

export type EstadoDosComentarios =
  | { carga: 'carregando' }
  | { carga: 'falha' }
  | { carga: 'pronta'; comentarios: Comentario[] };

interface Avisos {
  /** O total mudou (comentou ou excluiu). */
  aoMudarTotal: (total: number) => void;
  /** A publicação foi excluída por quem publicou. */
  aoSumir: () => void;
}

const iguais = (a: Comentario[], b: Comentario[]) => JSON.stringify(a) === JSON.stringify(b);

/** Os comentários de uma publicação aberta; comentar e excluir esperam a resposta. */
export function useComentarios(id: string, { aoMudarTotal, aoSumir }: Avisos) {
  const porta = usePortaRede();
  const [estado, setEstado] = useState<EstadoDosComentarios>({
    carga: 'carregando',
  });
  const [tentativa, setTentativa] = useState(0);
  // O total sobe para a publicação depois que a lista muda, nunca de dentro do atualizador do estado.
  const totalMudou = useRef(false);
  /** Quantas vezes ela comentou ou excluiu, e qual pedido de lista vale: a atualização em segundo plano confere os dois. */
  const mudancas = useRef(0);
  const leitura = useRef(0);

  useEffect(() => {
    if (!totalMudou.current || estado.carga !== 'pronta') return;
    totalMudou.current = false;
    aoMudarTotal(estado.comentarios.length);
  }, [estado, aoMudarTotal]);

  useEffect(() => {
    let valendo = true;
    leitura.current += 1;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- novo pedido: o que estava na tela sai
    setEstado({ carga: 'carregando' });
    porta.comentarios(id).then(
      (comentarios) => {
        if (valendo) setEstado({ carga: 'pronta', comentarios });
      },
      (erro: unknown) => {
        if (!valendo || deOutraSessao(erro)) return;
        if (naoExisteMais(erro)) aoSumir();
        else setEstado({ carga: 'falha' });
      },
    );
    return () => {
      valendo = false;
    };
    // Os avisos mudam a cada render de quem chama; só o id e a tentativa refazem o pedido.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [porta, id, tentativa]);

  /** Levanta o erro para o campo manter o rascunho; 404 avisa que a publicação sumiu. */
  const comentar = useCallback(
    async (texto: string) => {
      try {
        const novo = await porta.comentar(id, texto);
        mudancas.current += 1;
        setEstado((atual) => {
          if (atual.carga !== 'pronta') return atual;
          totalMudou.current = true;
          return { carga: 'pronta', comentarios: [...atual.comentarios, novo] };
        });
      } catch (erro) {
        if (naoExisteMais(erro)) aoSumir();
        throw erro;
      }
    },
    [aoSumir, id, porta],
  );

  const excluir = useCallback(
    async (comentarioId: string) => {
      try {
        await porta.excluirComentario(comentarioId);
      } catch (erro) {
        if (!naoExisteMais(erro)) throw erro;
      }
      mudancas.current += 1;
      setEstado((atual) => {
        if (atual.carga !== 'pronta') return atual;
        totalMudou.current = true;
        return { carga: 'pronta', comentarios: atual.comentarios.filter((c) => c.id !== comentarioId) };
      });
    },
    [porta],
  );

  const tentarDeNovo = useCallback(() => setTentativa((n) => n + 1), []);

  /**
   * Relê a lista em silêncio e troca só se mudou. Descarta a leitura que ficou mais velha que a lista (ela comentou
   * ou excluiu no meio) e a que falhou; 404 é publicação excluída.
   */
  const atualizar = useCallback(async () => {
    const minhaLeitura = leitura.current;
    const minhasMudancas = mudancas.current;
    let recebidos: Comentario[];
    try {
      recebidos = await porta.comentarios(id);
    } catch (erro) {
      if (minhaLeitura === leitura.current && naoExisteMais(erro)) aoSumir();
      return;
    }
    if (minhaLeitura !== leitura.current || minhasMudancas !== mudancas.current) return;
    setEstado((atual) => {
      if (atual.carga !== 'pronta' || iguais(atual.comentarios, recebidos)) return atual;
      totalMudou.current = true;
      return { carga: 'pronta', comentarios: recebidos };
    });
  }, [aoSumir, id, porta]);

  return { estado, comentar, excluir, tentarDeNovo, atualizar };
}
