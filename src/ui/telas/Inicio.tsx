import { useSessao } from '../../aplicacao/sessao/Sessao';
import { saudacao } from '../../dominio/saudacao';
import { BotaoLink } from '../componentes/Botao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { CAMINHO_DO_ORACULO } from '../navegacao/abas';

/** Página inicial, na aba "Meus Alvos". */
export function Inicio() {
  const { usuaria } = useSessao();
  if (!usuaria) return null;
  return (
    <div className="flex flex-col items-start gap-5">
      <p className="text-lg font-bold wrap-anywhere text-marca">
        {`${saudacao(new Date().getHours())}, ${usuaria.nome}`}
      </p>
      <TituloDeSecao titulo="Qual é o seu próximo alvo hoje?" />
      <BotaoLink para={CAMINHO_DO_ORACULO}>Conversar no Oráculo</BotaoLink>
    </div>
  );
}
