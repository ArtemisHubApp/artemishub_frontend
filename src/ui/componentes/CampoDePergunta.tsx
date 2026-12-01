import { useId, type FormEvent, type KeyboardEvent, type Ref } from 'react';
import { PERGUNTA_MAXIMA, podeEnviar, tamanhoDaPergunta } from '../../dominio/conversa';
import { Botao } from './Botao';

interface PropsDoCampoDePergunta {
  valor: string;
  aoMudar: (valor: string) => void;
  aoEnviar: () => void;
  /** A pergunta saiu e a resposta não chegou: o campo fica vazio e só de leitura. */
  esperando?: boolean;
  /** Não dá para enviar agora; escrever continua liberado. */
  bloqueado?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

/** O campo de pergunta à Artemis: Enter envia, Shift+Enter quebra a linha. */
export function CampoDePergunta({ valor, aoMudar, aoEnviar, esperando, bloqueado, ref }: PropsDoCampoDePergunta) {
  const id = useId();
  const caracteres = tamanhoDaPergunta(valor);
  const longa = caracteres > PERGUNTA_MAXIMA;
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
    <form noValidate onSubmit={enviar} className="flex w-full flex-col gap-2">
      <label htmlFor={id} className="font-bold text-marca">
        Mensagem para a Artemis
      </label>
      <textarea
        ref={ref}
        id={id}
        rows={2}
        value={esperando ? '' : valor}
        readOnly={esperando}
        placeholder="Ex.: sou analista de sistemas em SP e ganho R$ 7.500. Está justo?"
        aria-invalid={longa || undefined}
        aria-describedby={`${id}-contador ${id}-privacidade`}
        onChange={(evento) => aoMudar(evento.target.value)}
        onKeyDown={aoTeclar}
        className={
          'field-sizing-content max-h-40 min-h-20 w-full resize-none rounded-campo border bg-superficie px-4 py-3 text-base text-texto ' +
          (longa ? 'border-2 border-acao' : 'border-borda-campo')
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <p id={`${id}-contador`} className={`text-sm ${longa ? 'font-bold text-acao' : 'text-texto-suave'}`}>
          {caracteres}/{PERGUNTA_MAXIMA}
          <span className="sr-only"> caracteres</span>
        </p>
        <Botao type="submit" carregando={esperando} disabled={naoEnvia}>
          Enviar
        </Botao>
      </div>
      {longa && (
        <p role="alert" className="text-sm font-bold text-acao">
          A pergunta passa de 1.000 caracteres.
        </p>
      )}
      <p id={`${id}-privacidade`} className="text-xs text-texto-suave">
        Cuide da sua privacidade: não compartilhe nome completo, CPF, endereço ou outros dados que identifiquem você.
      </p>
    </form>
  );
}
