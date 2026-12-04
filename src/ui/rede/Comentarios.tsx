import { useState, type FormEvent } from 'react';
import { useComentarios } from '../../aplicacao/rede/useComentarios';
import { quando, TAMANHO_DO_COMENTARIO } from '../../dominio/rede';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';

interface Props {
  publicacaoId: string;
  apelidoDaAutora: string;
  aoMudarTotal: (total: number) => void;
  aoSumir: () => void;
}

/** A lista de comentários, mais antigos primeiro, e o campo para comentar. */
export function Comentarios({ publicacaoId, apelidoDaAutora, aoMudarTotal, aoSumir }: Props) {
  const { estado, comentar, excluir, tentarDeNovo } = useComentarios(publicacaoId, { aoMudarTotal, aoSumir });
  const [rascunho, setRascunho] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const campo = `comentario-${publicacaoId}`;

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const texto = rascunho.trim();
    if (!texto || enviando) return;
    setEnviando(true);
    setFalhou(false);
    try {
      await comentar(texto);
      setRascunho('');
    } catch {
      setFalhou(true);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section aria-label={`Comentários da publicação de ${apelidoDaAutora}`} className="flex flex-col gap-3.5">
      {estado.carga === 'carregando' && <p className="text-texto-suave">Carregando os comentários…</p>}
      {estado.carga === 'falha' && (
        <FalhaDeConexao mensagem="Não deu para carregar os comentários." aoTentar={tentarDeNovo} />
      )}
      {estado.carga === 'pronta' && estado.comentarios.length > 0 && (
        <ol className="flex flex-col gap-3">
          {estado.comentarios.map((c) => (
            <li key={c.id} className="flex flex-col gap-1 rounded-campo bg-fundo px-4 py-3">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-bold text-marca">{c.autora.apelido}</span>
                <span className="text-sm text-texto-suave">
                  {[c.autora.area, quando(c.criadoEm, new Date())].filter(Boolean).join(' · ')}
                </span>
                {c.meu && (
                  <button
                    type="button"
                    onClick={() => void excluir(c.id).catch(() => setFalhou(true))}
                    aria-label="Excluir meu comentário"
                    className="ml-auto min-h-9 px-2 text-sm font-bold text-acao"
                  >
                    Excluir
                  </button>
                )}
              </div>
              <p className="leading-relaxed break-words whitespace-pre-line">{c.texto}</p>
            </li>
          ))}
        </ol>
      )}
      <form onSubmit={enviar} className="flex flex-wrap gap-2.5">
        <label htmlFor={campo} className="sr-only">
          Escreva um comentário
        </label>
        <input
          id={campo}
          type="text"
          value={rascunho}
          maxLength={TAMANHO_DO_COMENTARIO}
          placeholder="Escreva um comentário"
          onChange={(evento) => setRascunho(evento.target.value)}
          className="min-h-12 min-w-0 flex-[1_1_15rem] rounded-pilula border border-borda-campo bg-superficie px-4 text-base text-texto"
        />
        <Botao type="submit" variante="contorno" carregando={enviando}>
          Comentar
        </Botao>
      </form>
      {falhou && <Aviso variante="erro">Não deu para salvar. Tente de novo.</Aviso>}
    </section>
  );
}
