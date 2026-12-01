export type Origem = 'pdf_texto' | 'pdf_escaneado' | 'foto';

/** Um trecho pessoal que a leitura marcou. */
export interface Trecho {
  categoria: 'email' | 'telefone' | 'cpf' | 'cep' | 'nome' | 'endereco';
  texto: string;
}

/** O que o leitor devolveu, para ela conferir; nada está guardado ainda. */
export interface Leitura {
  texto: string;
  origem: Origem;
  modelo: string;
  trechos: Trecho[];
}

export interface Curriculo {
  texto: string;
  atualizadoEm: string;
}

export interface CurriculoConferido {
  texto: string;
  origem: Origem;
  modelo: string;
  retirar: string[];
}

export const TIPOS_ACEITOS = 'application/pdf,image/jpeg,image/png';
/** Os mesmos limites do backend, que é quem decide; aqui só para avisar antes de enviar. */
export const TAMANHO_MAXIMO = 10 * 1024 * 1024;
export const TEXTO_MAXIMO = 30_000;
const RETIRAR_MAXIMO = 20;

export const arquivoGrandeDemais = (bytes: number) => bytes > TAMANHO_MAXIMO;

export const textoInvalido = (texto: string) => texto.trim() === '' || [...texto].length > TEXTO_MAXIMO;

/** Nome e endereço ela escolhe; e-mail, telefone, CPF e CEP saem sempre. */
export const opcional = ({ categoria }: Trecho) => categoria === 'nome' || categoria === 'endereco';

export const semRepetir = (trechos: readonly Trecho[]) => [...new Map(trechos.map((t) => [t.texto, t])).values()];

/**
 * O que vai no PUT: os opcionais marcados e todos os obrigatórios (o OCR às vezes lê um e-mail de um
 * jeito que a máscara do backend não reconhece). Acima do limite do backend, o que sobra já sai daqui.
 */
export function prepararParaGuardar(texto: string, trechos: readonly Trecho[], marcados: ReadonlySet<string>) {
  const saem = semRepetir(trechos)
    .filter((t) => !opcional(t) || marcados.has(t.texto))
    .map((t) => t.texto);
  const semOExcedente = saem.slice(RETIRAR_MAXIMO).reduce((resto, t) => resto.replaceAll(t, '[retirado]'), texto);
  return { texto: semOExcedente, retirar: saem.slice(0, RETIRAR_MAXIMO) };
}

export function dataPorExtenso(iso: string): string {
  const data = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
  return data.replace(/^1 /, '1º ');
}
