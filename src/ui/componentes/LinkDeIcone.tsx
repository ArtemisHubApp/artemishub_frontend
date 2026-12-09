import { Link } from 'react-router';
import { ESTILO_DA_BARRA } from './estiloDaBarra';
import { Icone, type NomeDoIcone } from './Icone';

interface PropsDoLinkDeIcone {
  /** Nome acessível: o ícone é decorativo. */
  rotulo: string;
  icone: NomeDoIcone;
  para: string;
}

/** A seta da barra quando ela troca de rota (Criar conta → Entrar): mesmo visual do `BotaoDeIcone` `barra`, mas é link. */
export function LinkDeIcone({ rotulo, icone, para }: PropsDoLinkDeIcone) {
  return (
    <Link to={para} aria-label={rotulo} className={`flex size-12 shrink-0 items-center justify-center ${ESTILO_DA_BARRA}`}>
      <Icone nome={icone} />
    </Link>
  );
}
