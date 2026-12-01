import { useId, type FormEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { PERGUNTA_MAXIMA, podeEnviar, tamanhoDaPergunta } from '../../dominio/conversa';
import { BotaoDeIcone } from './BotaoDeIcone';

/** A partir daqui o contador aparece. */
const PERTO_DO_LIMITE = 900;

interface PropsDoCampoDePergunta {
  valor: string;
  aoMudar: (valor: string) => void;
  aoEnviar: () => void;
  /** A pergunta saiu e a resposta não chegou: o campo fica vazio e só de leitura. */
  esperando?: boolean;
  /** Não dá para enviar agora; escrever continua liberado. */
  bloqueado?: boolean;
  /** O que houve com o último envio, junto do campo. */
  aviso?: ReactNode;
  ref?: Ref<HTMLTextAreaElement>;
}

/**
 * O campo de pergunta à Artemis: Enter envia, Shift+Enter quebra a linha. São dois blocos, para o pai
 * ser o cartão: o campo fica à vista ao rolar; o aviso de privacidade, não (comprimiria a leitura).
 */
export function CampoDePergunta({ valor, aoMudar, aoEnviar, esperando, bloqueado, aviso, ref }: PropsDoCampoDePergunta) {
  const id = useId();
  const caracteres = tamanhoDaPergunta(valor);
  const longa = caracteres > PERGUNTA_MAXIMA;
  const contando = caracteres >= PERTO_DO_LIMITE && !esperando;
  const naoEnvia = esperando || bloqueado || !podeEnviar(valor);

  function enviar(evento?: FormEvent) {
    evento?.preventDefault();
    if (!naoEnvia) aoEnviar();
  }

  function aoTeclar(evento: KeyboardEvent) {
    // keyCode 229: o Safari não marca isComposing no Enter que confirma um acento.
    if (evento.key !== 'Enter' || evento.shiftKey || evento.nativeEvent.isComposing || evento.keyCode === 229) return;
    evento.preventDefault();
    enviar();
  }

  return (
    <>
      <form noValidate onSubmit={enviar} className="rodape-do-chat flex flex-col gap-1.5 bg-superficie px-3 pt-2 pb-2 sm:px-6">
        {aviso}
        <label htmlFor={id} className="text-sm font-bold text-marca">
          Mensagem para a Artemis
        </label>
        <div
          className={
            'flex flex-wrap items-end justify-end gap-2 rounded-campo bg-superficie p-1.5 has-[textarea:focus-visible]:outline-3 has-[textarea:focus-visible]:outline-offset-2 ' +
            (longa ? 'border-2 border-acao' : 'border border-borda-campo')
          }
        >
          <textarea
            ref={ref}
            id={id}
            rows={2}
            value={esperando ? '' : valor}
            readOnly={esperando}
            placeholder="Ex.: sou analista de sistemas em SP e ganho R$ 7.500. Está justo?"
            aria-invalid={longa || undefined}
            aria-describedby={`${contando ? `${id}-contador ` : ''}${id}-privacidade`}
            onChange={(evento) => aoMudar(evento.target.value)}
            onKeyDown={aoTeclar}
            className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 basis-40 resize-none bg-transparent px-1.5 py-2.5 text-base leading-snug text-texto placeholder:text-sm focus-visible:outline-none sm:px-2"
          />
          <BotaoDeIcone rotulo="Enviar mensagem" icone="aviao" variante="enviar" carregando={esperando} disabled={naoEnvia} />
        </div>
        {contando && (
          <p id={`${id}-contador`} className={`self-end text-sm ${longa ? 'font-bold text-acao' : 'text-texto-suave'}`}>
            {caracteres}/{PERGUNTA_MAXIMA}
            <span className="sr-only"> caracteres</span>
          </p>
        )}
        {longa && (
          <p role="alert" className="text-sm font-bold text-acao">
            A pergunta passa de 1.000 caracteres.
          </p>
        )}
      </form>
      <p id={`${id}-privacidade`} className="px-3 pb-4 text-xs leading-relaxed text-texto-suave sm:px-6">
        Cuide da sua privacidade: não compartilhe nome completo, CPF, endereço ou outros dados que identifiquem você.
      </p>
    </>
  );
}
