interface PropsDoIndicador {
  /** A conversa ainda não existe. */
  nova: boolean;
  ligado?: boolean;
  /** Pediu-se para ligar e não se sabe se ligou. */
  incerto?: boolean;
  /** Ela pediu para desligar e o backend ainda não confirmou (na nova: ainda não há o que confirmar). */
  pedido: boolean;
  desligando?: boolean;
  desligouAqui?: boolean;
  aoDesligar: () => void;
}

const DESLIGADO = 'Currículo desligado nesta conversa.';

function situacao({ nova, ligado, incerto, pedido, desligando, desligouAqui }: PropsDoIndicador) {
  if (pedido && nova) return { texto: DESLIGADO };
  if (pedido && desligando) return { texto: 'Desligando o currículo…' };
  if (pedido) {
    const texto = 'Não deu para confirmar que o currículo foi desligado. Sem isso, a pergunta não é enviada.';
    return { texto, botao: 'Tentar desligar de novo', rotulo: 'Tentar desligar de novo' };
  }
  const desligar = { botao: 'Desligar', rotulo: 'Desligar o currículo nesta conversa' };
  if (incerto) return { texto: 'O currículo pode estar ligado nesta conversa.', ...desligar };
  if (ligado) {
    const texto = nova ? 'Seu currículo guardado vai junto com a primeira pergunta.' : 'Currículo ligado: vai junto com suas perguntas.';
    return { texto, ...desligar };
  }
  return desligouAqui ? { texto: DESLIGADO } : undefined;
}

/**
 * Junto do campo de pergunta: se o currículo vai junto, e como desligar. A região fica montada mesmo
 * vazia, para o leitor de tela anunciar o primeiro aviso.
 */
export function IndicadorDoCurriculo(props: PropsDoIndicador) {
  const atual = situacao(props);
  return (
    <div className={atual ? 'flex items-center justify-between gap-2 text-sm text-texto-suave' : 'sr-only'}>
      <p role="status" data-testid="indicador-do-curriculo" className="min-w-0">
        {atual?.texto}
      </p>
      {atual?.botao && (
        <button
          type="button"
          aria-label={atual.rotulo}
          onClick={props.aoDesligar}
          className="min-h-11 shrink-0 rounded-pilula border border-borda-acao px-3 font-bold text-acao-texto hover:bg-superficie-suave"
        >
          {atual.botao}
        </button>
      )}
    </div>
  );
}
