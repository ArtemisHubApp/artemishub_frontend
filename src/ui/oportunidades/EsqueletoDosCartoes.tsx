/** Enquanto a lista de vagas ou da Academia carrega: três cartões vazios, sem spinner solto. */
export function EsqueletoDosCartoes() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      {[0, 1, 2].map((n) => (
        <div key={n} className="h-52 rounded-cartao bg-superficie-suave motion-safe:animate-pulse" />
      ))}
    </div>
  );
}
