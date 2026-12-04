const COMBINADOS = [
  'Conte o que funcionou para você, com detalhes que ajudem outra mulher.',
  'Não exponha colegas, chefias ou empresas pelo nome.',
  'Salário, só o seu e só se quiser.',
  'Discordar pode; diminuir ninguém.',
];

/** Os combinados da Rede e o que ainda vem (mentoras e círculos). */
export function LateralDaRede() {
  return (
    <aside aria-label="Sobre a Rede" className="flex flex-col gap-5">
      <section aria-labelledby="combinados" className="flex flex-col gap-3 rounded-cartao bg-superficie-suave p-6">
        <h2 id="combinados" className="font-titulo text-2xl text-marca">
          Combinados da Rede
        </h2>
        <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-texto">
          {COMBINADOS.map((combinado) => (
            <li key={combinado}>{combinado}</li>
          ))}
        </ul>
      </section>
      <section
        aria-labelledby="em-breve-rede"
        className="flex flex-col gap-2 rounded-cartao bg-marca p-6 text-texto-sobre-acao"
      >
        <p className="text-xs font-bold tracking-widest uppercase">Em breve</p>
        <h2 id="em-breve-rede" className="font-titulo text-2xl">
          Mentoras e círculos
        </h2>
        <p className="leading-relaxed">
          Conversas marcadas com mentoras e grupos por área, como Mulheres em Dados. Enquanto isso, use o tema Mentoria
          para pedir ou oferecer ajuda.
        </p>
      </section>
    </aside>
  );
}
