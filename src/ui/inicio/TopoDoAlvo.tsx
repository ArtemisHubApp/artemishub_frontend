import { TEXTOS_DOS_ALVOS } from '../../dominio/alvos';
import { ALVOS, type Alvo } from '../../dominio/perfil';
import { etapaAtual, type EstadoDaEtapa } from '../../dominio/plano';
import { Botao, BotaoLink } from '../componentes/Botao';
import { Saudacao } from '../componentes/Saudacao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';

interface Props {
  saudacao: string;
  alvo: Alvo;
  estados: readonly EstadoDaEtapa[];
  /** Abrir a ação de uma etapa: quem chama grava `em_andamento` se ela ainda não começou. */
  aoAbrirEtapa: (indice: number) => void;
  aoTrocar: () => void;
}

/** Saudação, alvo, frase e o botão da etapa atual. */
export function TopoDoAlvo({ saudacao, alvo, estados, aoAbrirEtapa, aoTrocar }: Props) {
  const textos = TEXTOS_DOS_ALVOS[alvo];
  const atual = etapaAtual(estados);
  const textoAtual = atual === null ? undefined : textos.etapas[atual];
  const rotulo = ALVOS.find((a) => a.codigo === alvo)?.rotulo ?? '';
  return (
    <>
      <Saudacao texto={`${saudacao} · seu alvo`} />
      <TituloDeSecao titulo={rotulo} descricao={textos.frase} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {atual === null || !textoAtual ? (
          <p className="font-bold text-marca">Roadmap concluído. Hora de um alvo novo?</p>
        ) : (
          <BotaoLink para={textoAtual.destino} aoClicar={() => aoAbrirEtapa(atual)}>
            {textoAtual.acao}
          </BotaoLink>
        )}
        <Botao variante="suave" onClick={aoTrocar}>
          Trocar alvo
        </Botao>
      </div>
    </>
  );
}
