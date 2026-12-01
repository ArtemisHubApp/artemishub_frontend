import { useEffect, useRef } from 'react';
import type { Chat } from '../../../aplicacao/oraculo/chat';
import { ficouSemResposta } from '../../../dominio/conversa';
import { Aviso } from '../../componentes/Aviso';
import { AvisoAnunciado } from '../../componentes/AvisoAnunciado';
import { Botao } from '../../componentes/Botao';
import { Mensagem } from '../../componentes/Mensagem';

const ESPERA = 'Artemis está consultando as fontes. Pode levar até um minuto.';

/** As mensagens da conversa. A região é um `log`: o que chega é anunciado pelo leitor de tela. */
export function HistoricoDaConversa({ chat, aoAtualizar }: { chat: Chat; aoAtualizar: () => void }) {
  const { mensagens, pendente, carga } = chat;
  const lista = useRef<HTMLOListElement>(null);
  const quantas = mensagens.length + (pendente ? 1 : 0);

  // Leva a vista ao começo da última mensagem: uma resposta longa é lida do início.
  useEffect(() => {
    lista.current?.lastElementChild?.scrollIntoView?.({ block: 'start' });
  }, [quantas]);

  return (
    <div className="flex flex-col gap-4">
      {carga === 'carregando' && <Aviso variante="informacao">Carregando a conversa…</Aviso>}
      <div role="log" aria-label="Mensagens">
        <ol ref={lista} className="flex flex-col gap-5">
          {mensagens.map((mensagem, indice) => (
            <li key={mensagem.id} className="flex flex-col gap-2">
              <Mensagem autora={mensagem.autora} texto={mensagem.texto} />
              {ficouSemResposta(mensagens, mensagem) && (
                <div className="flex flex-col items-end gap-2">
                  <p className="text-sm font-bold text-marca">Esta pergunta ficou sem resposta.</p>
                  {/* A última ainda pode estar sendo respondida (outra aba, ou a conexão caiu). */}
                  {indice === mensagens.length - 1 && !pendente && (
                    <Botao variante="contorno" onClick={aoAtualizar}>
                      Atualizar conversa
                    </Botao>
                  )}
                </div>
              )}
            </li>
          ))}
          {pendente && (
            <li>
              <Mensagem autora="usuaria" texto={pendente} />
            </li>
          )}
        </ol>
      </div>
      <AvisoAnunciado texto={pendente ? ESPERA : undefined} />
    </div>
  );
}
