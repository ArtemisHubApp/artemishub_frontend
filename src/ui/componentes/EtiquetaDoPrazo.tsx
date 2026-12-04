import type { Prazo } from '../../dominio/oportunidades';

interface Props {
  prazo: Prazo;
  /** Sobre um cartão colorido, o prazo neutro fica branco. */
  sobreCor?: boolean;
}

/** O prazo de uma vaga ou oportunidade, sempre em texto; urgente (até 7 dias) em vermelho, o resto neutro. */
export function EtiquetaDoPrazo({ prazo, sobreCor = false }: Props) {
  const neutro = sobreCor ? 'bg-superficie text-marca' : 'bg-fundo text-marca';
  return (
    <span
      className={`self-start rounded-pilula px-3 py-1.5 text-sm font-bold ${
        prazo.urgente ? 'bg-acao text-texto-sobre-acao' : neutro
      }`}
    >
      {prazo.texto}
    </span>
  );
}
