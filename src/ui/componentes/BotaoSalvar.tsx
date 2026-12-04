import { Icone } from './Icone';

interface PropsDoBotaoSalvar {
  salvo: boolean;
  /** O item, para o nome acessível: "a vaga Analista de dados", "a publicação de Ana". */
  nome: string;
  aoClicar: () => void;
}

/** Salvar ou tirar das salvas: texto e marcador, sem borda. */
export function BotaoSalvar({ salvo, nome, aoClicar }: PropsDoBotaoSalvar) {
  return (
    <button
      type="button"
      aria-pressed={salvo}
      aria-label={`${salvo ? 'Tirar das salvas' : 'Salvar'} ${nome}`}
      onClick={aoClicar}
      className="inline-flex min-h-11 items-center gap-2 rounded-pilula px-3 font-bold text-marca hover:bg-superficie-suave"
    >
      <Icone nome="marcador" preenchido={salvo} />
      {salvo ? 'Salva' : 'Salvar'}
    </button>
  );
}
