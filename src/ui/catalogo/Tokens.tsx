const CORES = [
  ['fundo', 'bg-fundo'],
  ['fundo-alternativo', 'bg-fundo-alternativo'],
  ['superficie', 'bg-superficie'],
  ['superficie-suave', 'bg-superficie-suave'],
  ['destaque', 'bg-destaque'],
  ['texto', 'bg-texto'],
  ['texto-suave', 'bg-texto-suave'],
  ['marca', 'bg-marca'],
  ['marca-escura', 'bg-marca-escura'],
  ['acao', 'bg-acao'],
  ['detalhe', 'bg-detalhe'],
  ['borda-campo', 'bg-borda-campo'],
] as const;

/** Amostras das cores de src/ui/estilo.css, pelo nome do token. */
export function Tokens() {
  return (
    <section aria-labelledby="tokens" className="flex flex-col gap-4">
      <h2 id="tokens" className="font-titulo text-3xl">
        Cores
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CORES.map(([nome, classe]) => (
          <li key={nome} className="flex items-center gap-3 text-sm">
            <span aria-hidden="true" className={`size-10 shrink-0 rounded-campo border border-borda ${classe}`} />
            <code>--color-{nome}</code>
          </li>
        ))}
      </ul>
    </section>
  );
}
