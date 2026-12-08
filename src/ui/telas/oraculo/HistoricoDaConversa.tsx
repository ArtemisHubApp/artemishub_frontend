import { useEffect, useRef } from 'react';
import type { Chat } from '../../../aplicacao/oraculo/chat';
import { ficouSemResposta, perguntaARepetir } from '../../../dominio/conversa';
import { Aviso } from '../../componentes/Aviso';
import { AvisoAnunciado } from '../../componentes/AvisoAnunciado';
import { Botao } from '../../componentes/Botao';
import { Mensagem } from '../../componentes/Mensagem';

const ESPERA = 'Artemis está consultando as fontes. Pode levar até um minuto.';
const BOAS_VINDAS =
  'Oi, eu sou a Artemis. O que você quer saber sobre salário na sua área ou sobre seus direitos no trabalho?';
/** Parte da janela que o campo fixo e a navegação não cobrem, com folga. */
const ALTURA_LIVRE = 0.6;

interface PropsDoHistorico {
  chat: Chat;
  aoAtualizar: () => void;
  aoRepetir: (pergunta: string) => void;
}

/** As mensagens da conversa. A região é um `log`: o que chega é anunciado pelo leitor de tela. */
export function HistoricoDaConversa({ chat, aoAtualizar, aoRepetir }: PropsDoHistorico) {
  const { mensagens, pendente, carga } = chat;
  const lista = useRef<HTMLOListElement>(null);
  const quantas = mensagens.length + (pendente ? 1 : 0);
  const vazia = carga === 'pronta' && quantas === 0;
  const repetivel = carga === 'pronta' && !pendente && chat.aviso?.tipo !== 'semConfirmar';
  const aRepetir = repetivel ? perguntaARepetir(mensagens) : undefined;

  // Se a última mensagem não está à vista, vai ao começo dela: uma resposta longa é lida do início.
  useEffect(() => {
    const ultima = lista.current?.lastElementChild;
    if (!ultima) return;
    const { top, bottom } = ultima.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight * ALTURA_LIVRE) ultima.scrollIntoView?.({ block: 'start' });
  }, [quantas]);

  return (
    <div className="flex min-h-80 flex-1 flex-col gap-5 p-4 sm:p-7">
      {carga === 'carregando' && <Aviso variante="informacao">Carregando a conversa…</Aviso>}
      {vazia && <Mensagem autora="artemis" texto={BOAS_VINDAS} />}
      <div role="log" aria-label="Mensagens">
        <ol ref={lista} className="flex flex-col gap-5">
          {mensagens.map((mensagem, indice) => (
            <li key={mensagem.id} className="flex flex-col gap-2">
              <Mensagem autora={mensagem.autora} texto={mensagem.texto} />
              {ficouSemResposta(mensagens, mensagem) && (
                <div className="flex flex-col items-end gap-2">
                  <p className="text-base font-bold text-marca">Esta pergunta ficou sem resposta.</p>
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
      {aRepetir !== undefined && (
        <div className="self-start">
          <Botao variante="contorno" onClick={() => aoRepetir(aRepetir)}>
            Tentar de novo
          </Botao>
        </div>
      )}
      <div className={pendente ? 'max-w-[90%] self-start rounded-campo rounded-tl-sm bg-fundo p-4 *:font-normal' : undefined}>
        <AvisoAnunciado texto={pendente ? ESPERA : undefined} />
      </div>
    </div>
  );
}
