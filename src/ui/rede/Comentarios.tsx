import { useState, type FormEvent } from 'react';
import { ErroApi } from '../../aplicacao/erros';
import { useAtualizacaoPeriodica } from '../../aplicacao/rede/useAtualizacaoPeriodica';
import { useComentarios } from '../../aplicacao/rede/useComentarios';
import { quando, TAMANHO_DO_COMENTARIO } from '../../dominio/rede';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';

const TEXTO_DE_FALHA = 'Não deu para salvar. Tente de novo.';

/** 422 é o texto (vazio, só espaços invisíveis ou longo demais) ou a publicação já cheia de comentários. */
function textoDaFalha(erro: unknown): string {
  if (!(erro instanceof ErroApi) || erro.status !== 422) return TEXTO_DE_FALHA;
  if (erro.tipos.includes('limite_de_comentarios')) return 'Esta publicação chegou ao limite de comentários.';
  return 'O comentário não foi aceito. Confira se ele não ficou vazio ou longo demais.';
}

interface Props {
  publicacaoId: string;
  apelidoDaAutora: string;
  aoMudarTotal: (total: number) => void;
  aoSumir: () => void;
}

/** A lista de comentários, mais antigos primeiro, e o campo para comentar. */
export function Comentarios({ publicacaoId, apelidoDaAutora, aoMudarTotal, aoSumir }: Props) {
  const { estado, comentar, excluir, tentarDeNovo, atualizar } = useComentarios(publicacaoId, {
    aoMudarTotal,
    aoSumir,
  });
  useAtualizacaoPeriodica(atualizar, estado.carga === 'pronta');
  const [rascunho, setRascunho] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [falha, setFalha] = useState<string | null>(null);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    const texto = rascunho.trim();
    if (!texto || enviando) return;
    setEnviando(true);
    setFalha(null);
    try {
      await comentar(texto);
      setRascunho('');
    } catch (erro) {
      setFalha(textoDaFalha(erro));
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
                    onClick={() => void excluir(c.id).catch(() => setFalha(TEXTO_DE_FALHA))}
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
        <div className="min-w-0 flex-[1_1_15rem]">
          <Campo
            ocultarRotulo
            rotulo="Escreva um comentário"
            placeholder="Escreva um comentário"
            value={rascunho}
            maxLength={TAMANHO_DO_COMENTARIO}
            onChange={(evento) => setRascunho(evento.target.value)}
          />
        </div>
        <Botao type="submit" variante="contorno" carregando={enviando}>
          Comentar
        </Botao>
      </form>
      {falha && <Aviso variante="erro">{falha}</Aviso>}
    </section>
  );
}
