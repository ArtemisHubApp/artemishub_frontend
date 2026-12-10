import { diferencaEntreMulheresEHomens, formatarReais, type Recorte } from '../../dominio/mercado';

function Linha({ rotulo, recorte, largura, cor }: { rotulo: string; recorte: Recorte; largura: number; cor: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-3">
        <span>{rotulo}</span>
        <span className="font-bold">{formatarReais(recorte.p50)}</span>
      </div>
      <div aria-hidden="true" className="h-3.5 rounded-pilula bg-borda">
        <div className={`h-full rounded-pilula ${cor}`} style={{ width: `${largura}%` }} />
      </div>
    </div>
  );
}

/** Medianas de mulheres e homens no recorte; a diferença é bruta e o texto diz isso. */
export function MulheresEHomens({ mulheres, homens }: { mulheres: Recorte; homens: Recorte }) {
  const maior = Math.max(mulheres.p50, homens.p50);
  const diferenca = diferencaEntreMulheresEHomens(mulheres, homens);
  const frase =
    diferenca > 0
      ? `Mulheres ganham ${diferenca}% menos que homens neste recorte.`
      : diferenca < 0
        ? `Mulheres ganham ${-diferenca}% mais que homens neste recorte.`
        : 'Mulheres e homens têm a mesma mediana neste recorte.';
  return (
    <section
      aria-labelledby="titulo-genero"
      className="flex flex-[2_1_18rem] flex-col gap-5 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao ring-1 ring-inset ring-borda-peca sm:p-9"
    >
      <h2 id="titulo-genero" className="font-titulo text-3xl text-titulo-marca">
        Mulheres e homens neste recorte
      </h2>
      <div className="flex flex-col gap-3.5">
        <Linha rotulo="Mulheres (mediana)" recorte={mulheres} largura={(mulheres.p50 / maior) * 100} cor="bg-grafico-forte" />
        <Linha rotulo="Homens (mediana)" recorte={homens} largura={(homens.p50 / maior) * 100} cor="bg-grafico-suave" />
      </div>
      <p className="font-bold text-marca">{frase}</p>
      <p className="text-base leading-relaxed text-texto-suave">
        A diferença é bruta: compara medianas sem controlar escolaridade, tempo de casa, porte da empresa ou jornada. Não
        prova discriminação individual, mas mostra a desigualdade no recorte.
      </p>
    </section>
  );
}
