const COMBINADOS = [
  'Conte o que funcionou para você, com detalhes que ajudem outra mulher.',
  'Proteja quem não está aqui: não cite colegas, chefias ou empresas pelo nome.',
  'Salário, só o seu e só se quiser.',
  'Discordar pode; diminuir ninguém.',
];

/** Os combinados da Rede e o que ainda vem (mentoras e círculos). */
export function LateralDaRede() {
  return (
    <aside aria-label="Sobre a Rede" className="flex flex-col gap-5">
      <section aria-labelledby="combinados" className="flex flex-col gap-3 rounded-cartao bg-superficie-suave p-6">
        <h2 id="combinados" className="font-titulo text-2xl text-titulo-marca">
          Um espaço de confiança, feito por nós
        </h2>
        <p className="leading-relaxed text-texto">
          Um espaço de mulheres em STEM para trocar com respeito. Ele fica melhor quando cada uma faz a sua parte.
        </p>
        <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-texto">
          {COMBINADOS.map((combinado) => (
            <li key={combinado}>{combinado}</li>
          ))}
        </ul>
      </section>
      <section
        aria-labelledby="em-breve-rede"
        className="flex flex-col gap-2 rounded-cartao bg-marca-escura p-6 text-texto-sobre-acao"
      >
        <p className="text-sm font-bold tracking-widest uppercase">Em breve</p>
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
