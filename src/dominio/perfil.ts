/** Perguntas, códigos e textos do onboarding. Os códigos são os que o backend aceita em `/v1/perfil`. */

export type Situacao = 'estudo' | 'clt' | 'autonoma_pj' | 'estagio' | 'procurando' | 'empreendedora' | 'transicao';
export type Formacao =
  | 'medio'
  | 'tecnico'
  | 'graduacao_andamento'
  | 'graduacao'
  | 'especializacao'
  | 'mestrado'
  | 'doutorado';
export type Area =
  | 'software'
  | 'dados_ia'
  | 'infra_seguranca'
  | 'produto_design'
  | 'engenharias'
  | 'ciencias'
  | 'saude_bio'
  | 'descobrindo';
export type Experiencia = 'nenhuma' | 'menos_de_1' | 'de_1_a_3' | 'de_3_a_6' | 'de_6_a_10' | 'mais_de_10';
export type Uf = string;
export type Alvo = 'oportunidade' | 'valor' | 'proximo_passo';
export type EstadoDoOnboarding = 'dispensado' | 'concluido';
export type FaixaDeIdade =
  | 'menos_de_18'
  | 'de_18_a_24'
  | 'de_25_a_34'
  | 'de_35_a_44'
  | 'de_45_a_54'
  | '55_ou_mais'
  | 'nao_informado';
export type CorOuRaca = 'branca' | 'preta' | 'parda' | 'amarela' | 'indigena' | 'nao_informado';
export type Genero = 'mulher_cis' | 'mulher_trans' | 'nao_binaria' | 'outra' | 'nao_informado';

export interface Perfil {
  situacao: Situacao[];
  formacao: Formacao | null;
  areas: Area[];
  cargo: string | null;
  experiencia: Experiencia | null;
  uf: Uf | null;
  alvo: Alvo | null;
  onboarding: EstadoDoOnboarding | null;
}

export const PERFIL_VAZIO: Perfil = {
  situacao: [],
  formacao: null,
  areas: [],
  cargo: null,
  experiencia: null,
  uf: null,
  alvo: null,
  onboarding: null,
};

export interface DadosDeImpacto {
  faixaIdade: FaixaDeIdade | null;
  corRaca: CorOuRaca | null;
  genero: Genero | null;
}

export const IMPACTO_VAZIO: DadosDeImpacto = { faixaIdade: null, corRaca: null, genero: null };

export interface Opcao<T> {
  codigo: T;
  rotulo: string;
}

export interface Pergunta {
  numero: 1 | 2 | 3 | 4 | 5 | 6;
  sobretitulo: string;
  titulo: string;
  dica: string;
  porque: string;
}

export const TOTAL_DE_PERGUNTAS = 6;
export const MAXIMO_DE_AREAS = 3;
export const TAMANHO_DO_CARGO = 80;

export const PERGUNTAS: readonly Pergunta[] = [
  {
    numero: 1,
    sobretitulo: 'Seu momento',
    titulo: 'O que você está fazendo hoje?',
    dica: 'Pode marcar mais de uma.',
    porque: 'Muda o tipo de oportunidade: bolsa e estágio para quem estuda, vaga e negociação para quem já trabalha.',
  },
  {
    numero: 2,
    sobretitulo: 'Formação',
    titulo: 'Qual é a sua formação?',
    dica: 'A mais alta que você concluiu ou está cursando.',
    porque: 'Muitos editais de bolsa, estágio e programa exigem um nível de formação.',
  },
  {
    numero: 3,
    sobretitulo: 'Sua área',
    titulo: 'Em que parte de STEM você está, ou quer estar?',
    dica: 'Até três.',
    porque: 'É o que separa uma vaga de dados de uma bolsa de engenharia. Sem isso, a recomendação vira sorteio.',
  },
  {
    numero: 4,
    sobretitulo: 'Experiência',
    titulo: 'Há quanto tempo você trabalha na área?',
    dica: 'Conte estágio e trabalho autônomo.',
    porque: 'Comparar salário só faz sentido com quem tem experiência parecida com a sua.',
  },
  {
    numero: 5,
    sobretitulo: 'Onde você está',
    titulo: 'Em que estado você mora?',
    dica: 'Só o estado. Nunca pedimos cidade nem endereço.',
    porque: 'Salários mudam muito de um estado para outro, e muitas bolsas e vagas são regionais.',
  },
  {
    numero: 6,
    sobretitulo: 'Seu alvo',
    titulo: 'Qual é o seu alvo agora?',
    dica: 'Escolha um. Você pode trocar quando quiser.',
    porque: 'Seu alvo decide o que aparece primeiro no início e por onde o Oráculo começa a conversa.',
  },
];

export const SITUACOES: readonly Opcao<Situacao>[] = [
  { codigo: 'estudo', rotulo: 'Estudo' },
  { codigo: 'clt', rotulo: 'Trabalho com carteira assinada' },
  { codigo: 'autonoma_pj', rotulo: 'Trabalho como autônoma ou PJ' },
  { codigo: 'estagio', rotulo: 'Faço estágio ou sou aprendiz' },
  { codigo: 'procurando', rotulo: 'Estou procurando trabalho' },
  { codigo: 'empreendedora', rotulo: 'Sou empreendedora' },
  { codigo: 'transicao', rotulo: 'Estou mudando de área' },
];

export const FORMACOES: readonly Opcao<Formacao>[] = [
  { codigo: 'medio', rotulo: 'Ensino médio' },
  { codigo: 'tecnico', rotulo: 'Curso técnico' },
  { codigo: 'graduacao_andamento', rotulo: 'Graduação em andamento' },
  { codigo: 'graduacao', rotulo: 'Graduação concluída' },
  { codigo: 'especializacao', rotulo: 'Especialização ou MBA' },
  { codigo: 'mestrado', rotulo: 'Mestrado' },
  { codigo: 'doutorado', rotulo: 'Doutorado' },
];

export const AREAS: readonly Opcao<Area>[] = [
  { codigo: 'software', rotulo: 'Desenvolvimento de software' },
  { codigo: 'dados_ia', rotulo: 'Dados e IA' },
  { codigo: 'infra_seguranca', rotulo: 'Infraestrutura e segurança' },
  { codigo: 'produto_design', rotulo: 'Produto e design' },
  { codigo: 'engenharias', rotulo: 'Engenharias' },
  { codigo: 'ciencias', rotulo: 'Ciências exatas e da natureza' },
  { codigo: 'saude_bio', rotulo: 'Saúde e biotecnologia' },
  { codigo: 'descobrindo', rotulo: 'Ainda estou descobrindo' },
];

export const EXPERIENCIAS: readonly Opcao<Experiencia>[] = [
  { codigo: 'nenhuma', rotulo: 'Ainda não trabalhei na área' },
  { codigo: 'menos_de_1', rotulo: 'Menos de 1 ano' },
  { codigo: 'de_1_a_3', rotulo: '1 a 3 anos' },
  { codigo: 'de_3_a_6', rotulo: '3 a 6 anos' },
  { codigo: 'de_6_a_10', rotulo: '6 a 10 anos' },
  { codigo: 'mais_de_10', rotulo: 'Mais de 10 anos' },
];

export const UFS: readonly Opcao<Uf>[] = [
  ...(
    [
      ['AC', 'Acre'],
      ['AL', 'Alagoas'],
      ['AP', 'Amapá'],
      ['AM', 'Amazonas'],
      ['BA', 'Bahia'],
      ['CE', 'Ceará'],
      ['DF', 'Distrito Federal'],
      ['ES', 'Espírito Santo'],
      ['GO', 'Goiás'],
      ['MA', 'Maranhão'],
      ['MT', 'Mato Grosso'],
      ['MS', 'Mato Grosso do Sul'],
      ['MG', 'Minas Gerais'],
      ['PA', 'Pará'],
      ['PB', 'Paraíba'],
      ['PR', 'Paraná'],
      ['PE', 'Pernambuco'],
      ['PI', 'Piauí'],
      ['RJ', 'Rio de Janeiro'],
      ['RN', 'Rio Grande do Norte'],
      ['RS', 'Rio Grande do Sul'],
      ['RO', 'Rondônia'],
      ['RR', 'Roraima'],
      ['SC', 'Santa Catarina'],
      ['SP', 'São Paulo'],
      ['SE', 'Sergipe'],
      ['TO', 'Tocantins'],
    ] as const
  ).map(([codigo, rotulo]) => ({ codigo, rotulo })),
  { codigo: 'EX', rotulo: 'Moro fora do Brasil' },
];

export interface OpcaoDeAlvo extends Opcao<Alvo> {
  numeral: string;
  descricao: string;
  mensagem: string;
}

export const ALVOS: readonly OpcaoDeAlvo[] = [
  {
    codigo: 'oportunidade',
    numeral: 'I',
    rotulo: 'Encontrar uma oportunidade',
    descricao: 'Estágio, bolsa, vaga ou curso que combine com o seu momento.',
    mensagem: 'Alvo definido. O início vai abrir com oportunidades para você.',
  },
  {
    codigo: 'valor',
    numeral: 'II',
    rotulo: 'Receber um salário justo',
    descricao: 'Entender meu salário no mercado e treinar a negociação.',
    mensagem: 'Alvo definido. O início vai abrir com o seu lugar no mercado.',
  },
  {
    codigo: 'proximo_passo',
    numeral: 'III',
    rotulo: 'Planejar meu próximo passo',
    descricao: 'Crescer, me especializar ou mudar de área, com um plano.',
    mensagem: 'Alvo definido. O início vai abrir com o seu plano.',
  },
];

export const FAIXAS_DE_IDADE: readonly Opcao<FaixaDeIdade>[] = [
  { codigo: 'menos_de_18', rotulo: 'Menos de 18' },
  { codigo: 'de_18_a_24', rotulo: '18 a 24' },
  { codigo: 'de_25_a_34', rotulo: '25 a 34' },
  { codigo: 'de_35_a_44', rotulo: '35 a 44' },
  { codigo: 'de_45_a_54', rotulo: '45 a 54' },
  { codigo: '55_ou_mais', rotulo: '55 ou mais' },
  { codigo: 'nao_informado', rotulo: 'Prefiro não informar' },
];

export const CORES_OU_RACAS: readonly Opcao<CorOuRaca>[] = [
  { codigo: 'branca', rotulo: 'Branca' },
  { codigo: 'preta', rotulo: 'Preta' },
  { codigo: 'parda', rotulo: 'Parda' },
  { codigo: 'amarela', rotulo: 'Amarela' },
  { codigo: 'indigena', rotulo: 'Indígena' },
  { codigo: 'nao_informado', rotulo: 'Prefiro não informar' },
];

export const GENEROS: readonly Opcao<Genero>[] = [
  { codigo: 'mulher_cis', rotulo: 'Mulher cis' },
  { codigo: 'mulher_trans', rotulo: 'Mulher trans' },
  { codigo: 'nao_binaria', rotulo: 'Pessoa não binária' },
  { codigo: 'outra', rotulo: 'Outra' },
  { codigo: 'nao_informado', rotulo: 'Prefiro não informar' },
];

/** Só ajudam a digitar: o backend recebe o texto. */
export const OCUPACOES: readonly string[] = [
  'Analista de dados',
  'Cientista de dados',
  'Engenheira de dados',
  'Engenheira de machine learning',
  'Analista de BI',
  'Desenvolvedora de software',
  'Desenvolvedora front-end',
  'Desenvolvedora back-end',
  'Desenvolvedora mobile',
  'Engenheira de software',
  'Analista de sistemas',
  'Analista de suporte',
  'Analista de testes',
  'Engenheira DevOps',
  'Administradora de redes',
  'Analista de segurança da informação',
  'Designer de produto',
  'Designer UX',
  'Gerente de produto',
  'Gerente de projetos',
  'Engenheira civil',
  'Engenheira de produção',
  'Engenheira eletricista',
  'Engenheira mecânica',
  'Engenheira química',
  'Pesquisadora',
  'Bióloga',
  'Química',
  'Física',
  'Estatística',
  'Professora de matemática',
];

export const ROTULOS_DO_RESUMO: Record<number, string> = {
  1: 'Seu momento',
  2: 'Formação',
  3: 'Área e cargo',
  4: 'Experiência',
  5: 'Estado',
  6: 'Seu alvo',
};

export function respondida(perfil: Perfil, numero: number): boolean {
  switch (numero) {
    case 1:
      return perfil.situacao.length > 0;
    case 2:
      return perfil.formacao !== null;
    case 3:
      return perfil.areas.length > 0 || Boolean(perfil.cargo?.trim());
    case 4:
      return perfil.experiencia !== null;
    case 5:
      return perfil.uf !== null;
    case 6:
      return perfil.alvo !== null;
    default:
      return false;
  }
}

export function faltam(perfil: Perfil): number {
  return PERGUNTAS.filter((pergunta) => !respondida(perfil, pergunta.numero)).length;
}

/** 1 a 6; null com tudo respondido. */
export function primeiraSemResposta(perfil: Perfil): number | null {
  return PERGUNTAS.find((pergunta) => !respondida(perfil, pergunta.numero))?.numero ?? null;
}

export function dicaDaArea(perfil: Perfil): string {
  return perfil.areas.length >= MAXIMO_DE_AREAS ? 'Até três. Desmarque uma para trocar.' : 'Até três.';
}

const semAcento = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Até 4 ocupações que contêm o texto, sem diferenciar maiúsculas e acentos. */
export function sugerirOcupacoes(texto: string): string[] {
  const busca = semAcento(texto.trim());
  if (busca.length < 2 || busca.length > TAMANHO_DO_CARGO) return [];
  return OCUPACOES.filter((ocupacao) => {
    const normal = semAcento(ocupacao);
    return normal.includes(busca) && normal !== busca;
  }).slice(0, 4);
}

/** `?pergunta=N&voltar=conta`: só 1 a 7 inteiros, e o destino só `conta`. */
export function lerPedidoDeAlteracao(busca: string): { pergunta: number | null; voltarParaConta: boolean } {
  const parametros = new URLSearchParams(busca);
  const bruto = parametros.get('pergunta');
  const pergunta = bruto !== null && /^[1-7]$/.test(bruto) ? Number(bruto) : null;
  return { pergunta, voltarParaConta: pergunta !== null && parametros.get('voltar') === 'conta' };
}

function rotulos<T>(opcoes: readonly Opcao<T>[], codigos: readonly T[]): string[] {
  return opcoes.filter((opcao) => codigos.includes(opcao.codigo)).map((opcao) => opcao.rotulo);
}

/** Texto da resposta, para o resumo e Minha conta; null quando ela pulou. */
export function rotuloDe(perfil: Perfil, numero: number): string | null {
  if (!respondida(perfil, numero)) return null;
  switch (numero) {
    case 1:
      return rotulos(SITUACOES, perfil.situacao).join(', ');
    case 2:
      return rotulos(FORMACOES, [perfil.formacao]).join('');
    case 3: {
      const areas = rotulos(AREAS, perfil.areas).join(', ');
      const cargo = perfil.cargo?.trim() ?? '';
      return [areas, cargo].filter(Boolean).join(' · ');
    }
    case 4:
      return rotulos(EXPERIENCIAS, [perfil.experiencia]).join('');
    case 5:
      return perfil.uf === 'EX' ? 'Fora do Brasil' : rotulos(UFS, [perfil.uf]).join('');
    case 6:
      return rotulos(ALVOS, [perfil.alvo]).join('');
    default:
      return null;
  }
}
