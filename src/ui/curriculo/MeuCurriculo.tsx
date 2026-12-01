import { useEffect, useRef, useState } from 'react';
import { useEnvioDeCurriculo } from '../../aplicacao/curriculo/useEnvioDeCurriculo';
import { useMeuCurriculo } from '../../aplicacao/curriculo/useMeuCurriculo';
import { deOutraSessao } from '../../aplicacao/oraculo/naContaDaTela';
import { dataPorExtenso, type Curriculo } from '../../dominio/curriculo';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Cartao } from '../componentes/Cartao';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { mensagemDeFalha } from '../formularios/mensagens';
import { EnvioDeCurriculo } from './EnvioDeCurriculo';
import { GUARDADO_NA_CONTA } from './textos';

function TextoGuardado({ curriculo }: { curriculo: Curriculo }) {
  const [inteiro, setInteiro] = useState(false);
  return (
    <div className="flex w-full flex-col items-start gap-2">
      <p className="text-sm text-texto-suave">{`Guardado em ${dataPorExtenso(curriculo.atualizadoEm)}.`}</p>
      <p className={`w-full whitespace-pre-wrap wrap-anywhere ${inteiro ? '' : 'line-clamp-3'}`}>{curriculo.texto}</p>
      <Botao variante="contorno" aria-expanded={inteiro} onClick={() => setInteiro(!inteiro)}>
        {inteiro ? 'Mostrar menos' : 'Ver texto completo'}
      </Botao>
    </div>
  );
}

/** Em Minha conta: ver, trocar e apagar o currículo guardado. */
export function MeuCurriculo() {
  const { estado, carregar, apagar } = useMeuCurriculo();
  const { passo, envio } = useEnvioDeCurriculo();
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
  const guardado = passo?.tipo === 'guardado';
  useEffect(() => {
    if (guardado) void carregar();
  }, [guardado, carregar]);

  async function confirmar() {
    setApagando(true);
    try {
      await apagar();
      envio.fechar();
      setResultado({ variante: 'informacao', mensagem: 'Currículo apagado.' });
    } catch (erro) {
      if (deOutraSessao(erro)) return;
      const mensagem = `Não deu para confirmar se o currículo foi apagado. ${mensagemDeFalha(erro)}`;
      setResultado({ variante: 'erro', mensagem });
      void carregar();
    } finally {
      setApagando(false);
      setConfirmando(false);
    }
  }

  function trocar() {
    setResultado(undefined);
    setConfirmando(false);
    envio.abrir();
  }

  function fecharEnvio() {
    envio.fechar();
    // Depois de o painel modal sair: enquanto ele está aberto, o título não aceita foco.
    setTimeout(() => titulo.current?.focus());
  }

  const livre = !passo || guardado;

  return (
    <Cartao>
      <h2 ref={titulo} tabIndex={-1} className="text-lg font-bold">
        Meu currículo
      </h2>
      {resultado && (
        <Aviso variante={resultado.variante} ref={aviso}>
          {resultado.mensagem}
        </Aviso>
      )}
      {estado.carga === 'carregando' && <Aviso variante="informacao">Carregando seu currículo…</Aviso>}
      {estado.carga === 'falha' && <FalhaDeConexao mensagem={mensagemDeFalha(estado.erro)} aoTentar={() => void carregar()} />}
      {estado.carga === 'pronta' && !estado.curriculo && (
        <p>Você não tem currículo guardado. Enviar é opcional: se quiser, use o clipe no Oráculo de Carreira.</p>
      )}
      {estado.carga === 'pronta' && estado.curriculo && (
        <>
          <TextoGuardado curriculo={estado.curriculo} />
          {livre && !confirmando && (
            <div className="flex flex-wrap gap-3">
              <Botao variante="contorno" onClick={trocar}>
                Trocar currículo
              </Botao>
              <Botao
                variante="contorno"
                onClick={() => {
                  setResultado(undefined);
                  setConfirmando(true);
                }}
              >
                Apagar currículo
              </Botao>
            </div>
          )}
          {confirmando && (
            <div className="flex flex-col items-start gap-3">
              <p ref={pergunta} tabIndex={-1} className="font-bold text-marca">
                Apagar o currículo guardado? Ele deixa de ir junto com as perguntas em todas as conversas. Não dá para desfazer.
              </p>
              <div className="flex flex-wrap gap-3">
                <Botao carregando={apagando} onClick={() => void confirmar()}>
                  Apagar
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
        </>
      )}
      {passo && <EnvioDeCurriculo envio={envio} passo={passo} mensagemDeGuardado={GUARDADO_NA_CONTA} aoFechar={fecharEnvio} />}
    </Cartao>
  );
}
