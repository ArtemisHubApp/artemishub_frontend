import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { deOutraSessao } from '../../aplicacao/oraculo/naContaDaTela';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { ROTULOS_DO_RESUMO, rotuloDe } from '../../dominio/perfil';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Cartao } from '../componentes/Cartao';
import { Dado } from '../componentes/Dado';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { mensagemDeFalha } from '../formularios/mensagens';
import { CAMINHO_DO_ONBOARDING } from '../navegacao/caminhos';

export const alterar = (numero: number) => `${CAMINHO_DO_ONBOARDING}?pergunta=${numero}&voltar=conta`;

export function LinkDeAlterar({
  numero,
  rotulo,
  texto = 'Alterar',
}: {
  numero: number;
  rotulo: string;
  texto?: string;
}) {
  return (
    <Link
      to={alterar(numero)}
      aria-label={`${texto} ${rotulo.toLowerCase()}`}
      className="inline-flex min-h-11 shrink-0 items-center px-2 font-bold text-acao-texto underline-offset-4 hover:underline"
    >
      {texto}
    </Link>
  );
}

/** Em Minha conta: as respostas do onboarding, com "Alterar" e "Apagar respostas". */
export function SeuPerfil() {
  const { estado, recarregar, apagar } = usePerfilDaConta();
  const [confirmando, setConfirmando] = useState(false);
  const [apagando, setApagando] = useState(false);
  const [resultado, setResultado] = useState<{ variante: 'erro' | 'informacao'; mensagem: string }>();
  const pergunta = useRef<HTMLParagraphElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (confirmando) pergunta.current?.focus();
  }, [confirmando]);

  async function confirmar() {
    setApagando(true);
    try {
      await apagar();
      setResultado({ variante: 'informacao', mensagem: 'Respostas apagadas.' });
    } catch (erro) {
      if (deOutraSessao(erro)) return;
      setResultado({ variante: 'erro', mensagem: `Não deu para apagar agora. ${mensagemDeFalha(erro)}` });
    } finally {
      setApagando(false);
      setConfirmando(false);
    }
  }

  return (
    <Cartao>
      <h2 ref={titulo} tabIndex={-1} className="text-lg font-bold">
        Seu perfil
      </h2>
      {resultado && <Aviso variante={resultado.variante}>{resultado.mensagem}</Aviso>}
      {estado.carga === 'carregando' && <Aviso variante="informacao">Carregando seu perfil…</Aviso>}
      {estado.carga === 'falha' && (
        <FalhaDeConexao mensagem="Não foi possível abrir seu perfil agora." aoTentar={() => void recarregar()} />
      )}
      {estado.carga === 'pronta' && (
        <>
          {[1, 2, 3, 4, 5, 6].map((numero) => {
            const rotulo = ROTULOS_DO_RESUMO[numero] ?? '';
            const valor = rotuloDe(estado.perfil, numero);
            // Sem resposta, o convite é responder: "Alterar" sugeriria que já há algo ali.
            return (
              <Dado
                key={numero}
                rotulo={rotulo}
                valor={valor ?? 'Sem resposta'}
                acao={<LinkDeAlterar numero={numero} rotulo={rotulo} texto={valor ? 'Alterar' : 'Responder'} />}
              />
            );
          })}
          {!confirmando && (
            <Botao
              variante="contorno"
              onClick={() => {
                setResultado(undefined);
                setConfirmando(true);
              }}
            >
              Apagar respostas
            </Botao>
          )}
          {confirmando && (
            <div className="flex flex-col items-start gap-3">
              <p ref={pergunta} tabIndex={-1} className="font-bold text-marca">
                Apagar suas respostas? A Artemis volta a recomendar sem conhecer seu momento. Você pode responder de
                novo quando quiser.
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
    </Cartao>
  );
}
