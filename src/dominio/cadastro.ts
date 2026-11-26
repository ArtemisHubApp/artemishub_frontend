/** Os mesmos limites do backend, que é quem decide; aqui só para avisar antes de enviar. */
export const NOME_MAXIMO = 40;
export const SENHA_MINIMA = 8;
export const SENHA_MAXIMA = 128;

/** Conta caracteres como o backend: um emoji é um, não os dois que o `length` conta. */
const tamanho = (texto: string) => [...texto].length;

export function problemaNoNome(nome: string): 'vazio' | 'longo' | null {
  const normalizado = nome.normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!normalizado) return 'vazio';
  return tamanho(normalizado) > NOME_MAXIMO ? 'longo' : null;
}

export function problemaNaSenha(senha: string): 'tamanho' | null {
  const caracteres = tamanho(senha);
  return caracteres < SENHA_MINIMA || caracteres > SENHA_MAXIMA ? 'tamanho' : null;
}
