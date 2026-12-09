import type { Prazo } from '../../dominio/oportunidades';

/** O prazo de uma vaga ou oportunidade, sempre em texto; urgente (até 7 dias) em vermelho, o resto neutro. */
export function EtiquetaDoPrazo({ prazo }: { prazo: Prazo }) {
  return (
    <span
      className={`rounded-pilula px-3 py-1.5 text-sm font-bold ${
        prazo.urgente ? 'bg-acao text-texto-sobre-acao' : 'bg-fundo text-marca'
      }`}
    >
      {prazo.texto}
    </span>
  );
}
