import { useSessao } from '../../aplicacao/sessao/Sessao';
import { comoChamar, saudacao } from '../../dominio/saudacao';
import { BotaoLink } from '../componentes/Botao';
import { Saudacao } from '../componentes/Saudacao';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { CAMINHO_DO_ORACULO } from '../navegacao/abas';
import { CartaoDeRetomar } from '../onboarding/CartaoDeRetomar';

/** Página inicial, na aba "Meus Alvos". */
export function Inicio() {
  const { usuaria } = useSessao();
  if (!usuaria) return null;
  return (
    <div className="flex flex-col items-start gap-5">
      <Saudacao texto={`${saudacao(new Date().getHours())}, ${comoChamar(usuaria.nome)}`} />
      <TituloDeSecao titulo="Qual é o seu próximo alvo hoje?" />
      <BotaoLink para={CAMINHO_DO_ORACULO}>Conversar no Oráculo</BotaoLink>
      <CartaoDeRetomar />
    </div>
  );
}
