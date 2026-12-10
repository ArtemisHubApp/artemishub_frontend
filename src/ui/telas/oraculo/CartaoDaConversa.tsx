import { useRef, useState } from 'react';
import type { useEnvioDeCurriculo } from '../../../aplicacao/curriculo/useEnvioDeCurriculo';
import type { useConversa } from '../../../aplicacao/oraculo/useConversa';
import { BotaoDeIcone } from '../../componentes/BotaoDeIcone';
import { CampoDePergunta } from '../../componentes/CampoDePergunta';
import { FalhaDeConexao } from '../../componentes/FalhaDeConexao';
import { Icone } from '../../componentes/Icone';
import { LinkDeTexto } from '../../componentes/LinkDeTexto';
import { PainelLateral } from '../../componentes/PainelLateral';
import { EnvioDeCurriculo } from '../../curriculo/EnvioDeCurriculo';
import { IndicadorDoCurriculo } from '../../curriculo/IndicadorDoCurriculo';
import { GUARDADO_NA_CONVERSA } from '../../curriculo/textos';
import { mensagemDeFalha } from '../../formularios/mensagens';
import { AvisoDoEnvio } from './AvisoDoEnvio';
import { HistoricoDaConversa } from './HistoricoDaConversa';
import { caminhoDaConversa, SuasConversas } from './SuasConversas';

interface PropsDoCartaoDaConversa {
  id?: string;
  conversa: ReturnType<typeof useConversa>;
  aoEnviar: (repetida?: string) => void;
  curriculo: ReturnType<typeof useEnvioDeCurriculo>;
  /** Liga o currículo guardado a esta conversa. */
  vincular: () => Promise<void>;
  chaveDoHistorico: string;
  /** Sem a coluna ao lado, "Suas conversas" abre num painel pelo cabeçalho. */
  comPainel: boolean;
}

/** O chat: cabeçalho rosado, mensagens e o campo de pergunta. */
export function CartaoDaConversa({ id, conversa, aoEnviar, curriculo, vincular, chaveDoHistorico, comPainel }: PropsDoCartaoDaConversa) {
  const campo = useRef<HTMLTextAreaElement>(null);
  const [painelAberto, setPainelAberto] = useState(false);

  /** O que pediu a ação vai sumir ou desabilitar: o foco passa antes para o campo. */
  function pelaCaixa(acao: () => void) {
    campo.current?.focus();
    acao();
  }
  const { envio, passo } = curriculo;
  const podeAnexar = conversa.carga === 'pronta' && (!passo || passo.tipo === 'guardado');
  function fecharEnvio() {
    envio.fechar();
    // Depois de o painel modal sair: enquanto ele está aberto, o campo não aceita foco.
    setTimeout(() => campo.current?.focus());
  }
  /** Enquanto liga, não se sabe se a pergunta iria com o currículo. */
  const ligando = passo?.tipo === 'ligar' && passo.ligando;
  const recarregar = () => pelaCaixa(() => void conversa.recarregar());

  return (
    // Sem overflow-hidden: o campo de pergunta é fixo (sticky) dentro do cartão.
    <section aria-label="Conversa com a Artemis" className="flex w-full min-w-0 flex-1 flex-col rounded-cartao border border-borda bg-superficie shadow-cartao ring-1 ring-inset ring-borda-peca lg:self-stretch">
      <div className="flex items-center justify-between gap-2 rounded-t-cartao border-b border-borda bg-superficie-suave p-3 sm:gap-3 sm:p-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {/* Em rem, a consulta só vale com a fonte do navegador ampliada: o círculo cede o lugar ao nome. */}
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-pilula bg-acao text-texto-sobre-acao max-[19rem]:hidden">
            <Icone nome="oraculo" />
          </span>
          <h2 className="min-w-0 text-sm font-bold wrap-anywhere sm:text-base">Artemis · Conselho de carreira</h2>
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
          <HistoricoDaConversa
            key={chaveDoHistorico}
            chat={conversa}
            aoAtualizar={recarregar}
            aoRepetir={(texto) => pelaCaixa(() => aoEnviar(texto))}
          />
          {conversa.carga === 'falha' && (
            <div className="px-4 pb-4 sm:px-7">
              <FalhaDeConexao mensagem={mensagemDeFalha(conversa.falha)} aoTentar={recarregar} />
            </div>
          )}
          {passo && (
            <div className="px-4 pb-4 sm:px-7">
              <EnvioDeCurriculo
                envio={envio}
                passo={passo}
                mensagemDeGuardado={GUARDADO_NA_CONVERSA}
                vincular={vincular}
                // Uma pergunta está criando a conversa: guardar agora criaria outra.
                bloqueado={id === undefined && conversa.pendente !== undefined}
                aoFechar={fecharEnvio}
              />
            </div>
          )}
          <CampoDePergunta
            ref={campo}
            contexto={
              <IndicadorDoCurriculo
                nova={id === undefined}
                ligado={conversa.usaCurriculo}
                incerto={conversa.curriculoIncerto}
                pedido={conversa.semCurriculo}
                desligando={conversa.desligando}
                desligouAqui={conversa.desligouAqui}
                aoDesligar={() => pelaCaixa(conversa.desligarCurriculo)}
              />
            }
            anexo={{ aoAnexar: podeAnexar ? envio.abrir : undefined }}
            valor={conversa.texto}
            aoMudar={conversa.escrever}
            aoEnviar={() => pelaCaixa(() => aoEnviar())}
            esperando={conversa.pendente !== undefined}
            bloqueado={conversa.carga !== 'pronta' || conversa.aviso?.tipo === 'semConfirmar' || ligando}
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
