/** Como a API compara e-mails: sem espaços nas pontas e sem diferenciar maiúsculas. */
export function mesmoEmail(um: string, outro: string): boolean {
  const normalizar = (email: string) => email.trim().toLowerCase();
  return normalizar(um) === normalizar(outro);
}
