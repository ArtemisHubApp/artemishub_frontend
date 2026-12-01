interface PropsDoIndicador {
  /** A conversa ainda não existe. */
  nova: boolean;
  ligado?: boolean;
  /** Ela pediu para desligar e o backend ainda não confirmou (na nova: ainda não há o que confirmar). */
  pedido: boolean;
  desligando?: boolean;
  desligouAqui?: boolean;
  aoDesligar: () => void;
}

const DESLIGADO = 'Currículo desligado nesta conversa.';

function situacao({ nova, ligado, pedido, desligando, desligouAqui }: PropsDoIndicador) {
  if (pedido && nova) return { texto: DESLIGADO };
  if (pedido && desligando) return { texto: 'Desligando o currículo…' };
  if (pedido) {
    const texto = 'Não deu para confirmar que o currículo foi desligado. Sem isso, a pergunta não é enviada.';
    return { texto, botao: 'Tentar desligar de novo', rotulo: 'Tentar desligar de novo' };
  }
  if (ligado) {
    const texto = nova ? 'Seu currículo guardado vai junto com a primeira pergunta.' : 'Currículo ligado: vai junto com suas perguntas.';
    return { texto, botao: 'Desligar', rotulo: 'Desligar o currículo nesta conversa' };
  }
  return desligouAqui ? { texto: DESLIGADO } : undefined;
}

/** Junto do campo de pergunta: se o currículo vai junto, e como desligar. */
export function IndicadorDoCurriculo(props: PropsDoIndicador) {
  const atual = situacao(props);
  if (!atual) return null;
  return (
    <div className="flex items-center justify-between gap-2 text-xs text-texto-suave">
      <p role="status" className="min-w-0">
        {atual.texto}
      </p>
      {atual.botao && (
        <button
          type="button"
          aria-label={atual.rotulo}
          onClick={props.aoDesligar}
          className="min-h-11 shrink-0 rounded-pilula border border-borda-acao px-3 font-bold text-acao hover:bg-superficie-suave"
        >
          {atual.botao}
        </button>
      )}
    </div>
  );
}
