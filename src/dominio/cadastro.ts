/** Os mesmos limites do backend, que é quem decide; aqui só para avisar antes de enviar. */
export const NOME_MAXIMO = 40;
export const SENHA_MINIMA = 8;
export const SENHA_MAXIMA = 128;

/** Conta caracteres como o backend: um emoji é um, não os dois que o `length` conta. */
const tamanho = (texto: string) => [...texto].length;

/** Como o backend guarda: NFC, sem as pontas e com um espaço só entre as palavras. */
export function normalizarNome(nome: string): string {
  return nome.normalize('NFC').trim().replace(/\s+/g, ' ');
}

export function problemaNoNome(nome: string): 'vazio' | 'longo' | null {
  const normalizado = normalizarNome(nome);
  if (!normalizado) return 'vazio';
  return tamanho(normalizado) > NOME_MAXIMO ? 'longo' : null;
}

export function problemaNaSenha(senha: string): 'tamanho' | null {
  const caracteres = tamanho(senha);
  return caracteres < SENHA_MINIMA || caracteres > SENHA_MAXIMA ? 'tamanho' : null;
}
