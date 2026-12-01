/*
 * Uma barra só no começo: "//outro.site" e "/\outro.site" levam para fora, e o navegador apaga
 * tab e quebra de linha antes de ler o endereço.
 */
// eslint-disable-next-line no-control-regex
const ROTA_INTERNA = /^\/(?![/\\])[^\\\u0000-\u001f]*$/;

/** O caminho para voltar depois do login, ou null se não for uma rota do próprio app. */
export function destinoInterno(caminho: unknown): string | null {
  return typeof caminho === 'string' && ROTA_INTERNA.test(caminho) ? caminho : null;
}
