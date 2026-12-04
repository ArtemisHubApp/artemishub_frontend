/** Liga ou desliga um valor numa lista de escolhidos, sem mudar a original. */
export function alternar<T>(lista: readonly T[], valor: T): T[] {
  return lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor];
}
