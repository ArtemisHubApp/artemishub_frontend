import { useEffect, useRef, useState } from 'react';
import { ConversaRespondendo } from '../../aplicacao/erros';
import { useConversasDaConta } from '../../aplicacao/oraculo/ConversasDaConta';
import { deOutraSessao } from '../../aplicacao/oraculo/naContaDaTela';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Cartao } from '../componentes/Cartao';
import { mensagemDeFalha } from '../formularios/mensagens';

/** Em Minha conta: apagar de uma vez todas as conversas com a Artemis. */
export function MinhasConversas() {
  const { abertas } = useConversasDaConta();
  const [confirmando, setConfirmando] = useState(false);
  const [apagando, setApagando] = useState(false);
  const [resultado, setResultado] = useState<{ variante: 'erro' | 'informacao'; mensagem: string }>();
  const titulo = useRef<HTMLHeadingElement>(null);
  const pergunta = useRef<HTMLParagraphElement>(null);
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (confirmando) pergunta.current?.focus();
  }, [confirmando]);
  useEffect(() => aviso.current?.focus(), [resultado]);

  async function confirmar() {
    setApagando(true);
    try {
      await abertas.apagarTodas();
      setResultado({ variante: 'informacao', mensagem: 'Todas as conversas foram apagadas.' });
    } catch (erro) {
      if (deOutraSessao(erro)) return;
      const motivo = erro instanceof ConversaRespondendo ? erro.message : mensagemDeFalha(erro);
      setResultado({ variante: 'erro', mensagem: `Não deu para apagar as conversas. ${motivo}` });
    } finally {
      setApagando(false);
      setConfirmando(false);
    }
  }

  return (
    <Cartao>
      <h2 ref={titulo} tabIndex={-1} className="text-lg font-bold">
        Minhas conversas
      </h2>
      <p>Para apagar uma só, use "Apagar" na lista de conversas do Oráculo de Carreira.</p>
      {resultado && (
        <Aviso variante={resultado.variante} ref={aviso}>
          {resultado.mensagem}
        </Aviso>
      )}
      {!confirmando && (
        <div>
          <Botao
            variante="contorno"
            onClick={() => {
              setResultado(undefined);
              setConfirmando(true);
            }}
          >
            Apagar todas as conversas
          </Botao>
        </div>
      )}
      {confirmando && (
        <div className="flex flex-col items-start gap-3">
          <p ref={pergunta} tabIndex={-1} className="font-bold text-marca">
            Apagar todas as suas conversas? Não dá para desfazer.
          </p>
          <div className="flex flex-wrap gap-3">
            <Botao carregando={apagando} onClick={() => void confirmar()}>
              Sim, apagar tudo
            </Botao>
            <Botao
              variante="contorno"
              disabled={apagando}
              onClick={() => {
                titulo.current?.focus();
                setConfirmando(false);
              }}
            >
              Cancelar
            </Botao>
          </div>
        </div>
      )}
    </Cartao>
  );
}
