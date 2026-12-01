import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { NOVA } from '../../aplicacao/oraculo/chat';
import { useConversa } from '../../aplicacao/oraculo/useConversa';
import { Botao } from '../componentes/Botao';
import { CampoDePergunta } from '../componentes/CampoDePergunta';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { PainelLateral } from '../componentes/PainelLateral';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { mensagemDeFalha } from '../formularios/mensagens';
import { useTelaLarga } from '../navegacao/useTelaLarga';
import { focarTela } from '../navegacao/useTrocaDeTela';
import { AvisoDoEnvio } from './oraculo/AvisoDoEnvio';
import { HistoricoDaConversa } from './oraculo/HistoricoDaConversa';
import { caminhoDaConversa, SuasConversas } from './oraculo/SuasConversas';

const TITULO = 'Oráculo de Carreira';

/** A conversa com a Artemis: em /oraculo, uma nova; em /oraculo/:id, uma guardada. */
export function Oraculo() {
  const { id } = useParams();
  const chave = id ?? NOVA;
  const conversa = useConversa(chave);
  const telaLarga = useTelaLarga();
  const navegar = useNavigate();
  const campo = useRef<HTMLTextAreaElement>(null);
  const [painelAberto, setPainelAberto] = useState(false);
  /** A conversa que acabou de nascer da nova continua a mesma região na tela. */
  const [nascida, setNascida] = useState<string>();
  /** Para uma conversa criada não puxar de volta quem já foi para outra tela. */
  const naTela = useRef<string | null>(chave);
  const anterior = useRef(chave);
  useEffect(() => {
    // O link usado para trocar de conversa pode ter sumido junto com a anterior.
    if (anterior.current !== chave && document.activeElement === document.body) focarTela();
    anterior.current = chave;
    naTela.current = chave;
    return () => {
      naTela.current = null;
    };
  }, [chave]);

  const comecando = chave === NOVA && conversa.mensagens.length === 0 && !conversa.pendente;

  function enviar() {
    // O botão fica desabilitado durante a espera; o foco não pode se perder.
    campo.current?.focus();
    void conversa.enviar((criada) => {
      if (naTela.current !== NOVA) return;
      setNascida(criada);
      navegar(caminhoDaConversa(criada), { replace: true });
    });
  }

  /** O botão que pediu a releitura vai sumir: o foco passa antes para o campo. */
  function recarregar() {
    campo.current?.focus();
    void conversa.recarregar();
  }

  return (
    <div className="flex flex-1 flex-col lg:flex-row lg:gap-8">
      {telaLarga && (
        <section aria-labelledby="suas-conversas" className="sticky top-6 flex max-h-[calc(100dvh-3rem)] w-64 shrink-0 flex-col gap-3 self-start overflow-y-auto p-1">
          <h2 id="suas-conversas" className="font-titulo text-2xl text-acao">
            Suas conversas
          </h2>
          <SuasConversas atual={id} />
        </section>
      )}
      <div className="flex w-full max-w-180 min-w-0 flex-1 flex-col gap-5">
        {comecando ? (
          <TituloDeSecao
            sobretitulo="Mentoria com IA"
            titulo={TITULO}
            descricao="Descubra quanto o mercado paga, conheça seus direitos e chegue mais preparada à sua próxima conversa."
          />
        ) : (
          <h1 tabIndex={-1} className="sr-only">
            {TITULO}
          </h1>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-borda pb-3">
          <h2 className="font-bold text-marca">Artemis · Conselho de carreira</h2>
          {!telaLarga && (
            <Botao variante="contorno" aria-haspopup="dialog" onClick={() => setPainelAberto(true)}>
              Suas conversas
            </Botao>
          )}
        </div>
        {conversa.carga === 'inexistente' ? (
          <div className="flex flex-col items-start gap-2">
            <p className="font-bold text-marca">Esta conversa não existe mais.</p>
            <LinkDeTexto para={caminhoDaConversa()}>Nova conversa</LinkDeTexto>
          </div>
        ) : (
          <>
            <HistoricoDaConversa key={chave === nascida ? NOVA : chave} chat={conversa} aoAtualizar={recarregar} />
            {conversa.carga === 'falha' && (
              <FalhaDeConexao mensagem={mensagemDeFalha(conversa.falha)} aoTentar={recarregar} />
            )}
            <div className="rodape-do-chat mt-auto flex flex-col gap-3 bg-fundo pt-3 pb-1">
              {conversa.aviso && <AvisoDoEnvio aviso={conversa.aviso} aoVerificar={recarregar} />}
              <CampoDePergunta
                ref={campo}
                valor={conversa.texto}
                aoMudar={conversa.escrever}
                aoEnviar={enviar}
                esperando={conversa.pendente !== undefined}
                bloqueado={conversa.carga !== 'pronta' || conversa.aviso?.tipo === 'semConfirmar'}
              />
            </div>
          </>
        )}
      </div>
      {!telaLarga && painelAberto && (
        <PainelLateral titulo="Suas conversas" rotuloDeFechar="Fechar suas conversas" aoFechar={() => setPainelAberto(false)}>
          <SuasConversas atual={id} aoEscolher={() => setPainelAberto(false)} />
        </PainelLateral>
      )}
    </div>
  );
}
