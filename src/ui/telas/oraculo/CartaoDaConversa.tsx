import { useRef, useState } from 'react';
import type { useConversa } from '../../../aplicacao/oraculo/useConversa';
import { BotaoDeIcone } from '../../componentes/BotaoDeIcone';
import { CampoDePergunta } from '../../componentes/CampoDePergunta';
import { FalhaDeConexao } from '../../componentes/FalhaDeConexao';
import { Icone } from '../../componentes/Icone';
import { LinkDeTexto } from '../../componentes/LinkDeTexto';
import { PainelLateral } from '../../componentes/PainelLateral';
import { mensagemDeFalha } from '../../formularios/mensagens';
import { AvisoDoEnvio } from './AvisoDoEnvio';
import { HistoricoDaConversa } from './HistoricoDaConversa';
import { caminhoDaConversa, SuasConversas } from './SuasConversas';

interface PropsDoCartaoDaConversa {
  id?: string;
  conversa: ReturnType<typeof useConversa>;
  aoEnviar: () => void;
  chaveDoHistorico: string;
  /** Sem a coluna ao lado, "Suas conversas" abre num painel pelo cabeçalho. */
  comPainel: boolean;
}

/** O chat: cabeçalho rosado, mensagens e o campo de pergunta. */
export function CartaoDaConversa({ id, conversa, aoEnviar, chaveDoHistorico, comPainel }: PropsDoCartaoDaConversa) {
  const campo = useRef<HTMLTextAreaElement>(null);
  const [painelAberto, setPainelAberto] = useState(false);

  /** O que pediu a ação vai sumir ou desabilitar: o foco passa antes para o campo. */
  function pelaCaixa(acao: () => void) {
    campo.current?.focus();
    acao();
  }
  const recarregar = () => pelaCaixa(() => void conversa.recarregar());

  return (
    // Sem overflow-hidden: o campo de pergunta é fixo (sticky) dentro do cartão.
    <section aria-label="Conversa com a Artemis" className="flex w-full min-w-0 flex-1 flex-col rounded-cartao border border-borda bg-superficie shadow-cartao lg:self-stretch">
      <div className="flex items-center justify-between gap-3 rounded-t-cartao border-b border-borda bg-superficie-suave p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-pilula bg-acao text-texto-sobre-acao">
            <Icone nome="oraculo" />
          </span>
          <h2 className="min-w-0 font-bold wrap-anywhere">Artemis · Conselho de carreira</h2>
        </div>
        {comPainel && (
          <BotaoDeIcone
            rotulo="Suas conversas"
            texto="Suas conversas"
            icone="conversas"
            aria-haspopup="dialog"
            onClick={() => setPainelAberto(true)}
          />
        )}
      </div>
      {conversa.carga === 'inexistente' ? (
        <div className="flex min-h-80 flex-col items-start gap-2 p-4 sm:p-7">
          <p className="font-bold text-marca">Esta conversa não existe mais.</p>
          <LinkDeTexto para={caminhoDaConversa()}>Nova conversa</LinkDeTexto>
        </div>
      ) : (
        <>
          <HistoricoDaConversa key={chaveDoHistorico} chat={conversa} aoAtualizar={recarregar} />
          {conversa.carga === 'falha' && (
            <div className="px-4 pb-4 sm:px-7">
              <FalhaDeConexao mensagem={mensagemDeFalha(conversa.falha)} aoTentar={recarregar} />
            </div>
          )}
          <CampoDePergunta
            ref={campo}
            valor={conversa.texto}
            aoMudar={conversa.escrever}
            aoEnviar={() => pelaCaixa(aoEnviar)}
            esperando={conversa.pendente !== undefined}
            bloqueado={conversa.carga !== 'pronta' || conversa.aviso?.tipo === 'semConfirmar'}
            aviso={conversa.aviso && <AvisoDoEnvio aviso={conversa.aviso} aoVerificar={recarregar} />}
          />
        </>
      )}
      {comPainel && painelAberto && (
        <PainelLateral titulo="Suas conversas" rotuloDeFechar="Fechar suas conversas" aoFechar={() => setPainelAberto(false)}>
          <SuasConversas atual={id} aoEscolher={() => setPainelAberto(false)} />
        </PainelLateral>
      )}
    </section>
  );
}
