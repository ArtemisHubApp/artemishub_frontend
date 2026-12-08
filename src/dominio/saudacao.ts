export function saudacao(hora: number): 'Bom dia' | 'Boa tarde' | 'Boa noite' {
  if (hora >= 5 && hora < 12) return 'Bom dia';
  if (hora >= 12 && hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

/** Para saudar: a inicial de cada palavra em maiúscula; o resto fica como ela escreveu ("McKenzie"). */
export function comoChamar(nome: string): string {
  return nome
    .split(' ')
    .map((palavra) => {
      const [primeira = '', ...resto] = [...palavra];
      return primeira.toLocaleUpperCase('pt-BR') + resto.join('');
    })
    .join(' ');
}
