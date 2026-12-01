/** Um valor que a tela acompanha com `useSyncExternalStore` e que o código assíncrono lê na hora. */
export function observavel<T>(inicial: T) {
  let valor = inicial;
  const ouvintes = new Set<() => void>();
  return {
    ler: () => valor,
    mudar(novo: T): void {
      valor = novo;
      ouvintes.forEach((ouvinte) => ouvinte());
    },
    assinar(ouvinte: () => void): () => void {
      ouvintes.add(ouvinte);
      return () => {
        ouvintes.delete(ouvinte);
      };
    },
  };
}
