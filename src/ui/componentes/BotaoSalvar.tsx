import { Icone } from './Icone';

interface PropsDoBotaoSalvar {
  salvo: boolean;
  /** O item, para o nome acessível: "a vaga Analista de dados", "a publicação de Ana". */
  nome: string;
  aoClicar: () => void;
  /** No celular mostra só o marcador; o nome acessível continua no aria-label. */
  rotuloSoNaTelaLarga?: boolean;
}

/** Salvar ou tirar das salvas: texto e marcador, sem borda. */
export function BotaoSalvar({ salvo, nome, aoClicar, rotuloSoNaTelaLarga = false }: PropsDoBotaoSalvar) {
  return (
    <button
      type="button"
      aria-pressed={salvo}
      aria-label={`${salvo ? 'Tirar das salvas' : 'Salvar'} ${nome}`}
      onClick={aoClicar}
      className="inline-flex min-h-11 items-center gap-2 rounded-pilula px-3 font-bold text-marca hover:bg-superficie-suave"
    >
      <Icone nome="marcador" preenchido={salvo} />
      <span className={rotuloSoNaTelaLarga ? 'hidden sm:inline' : undefined}>{salvo ? 'Salva' : 'Salvar'}</span>
    </button>
  );
}
