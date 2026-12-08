/** Textos do Início por alvo (quadro 13). Nenhum cita cargo, estado ou outro dado da usuária. */
import { CAMINHO_DA_REDE, type Tema } from './rede';
import type { Alvo } from './perfil';

export interface TextoDeEtapa {
  titulo: string;
  descricao: string;
  acao: string;
  destino: string;
}

export interface TextosDoAlvo {
  roadmap: string;
  frase: string;
  etapas: readonly TextoDeEtapa[];
  dica: {
    secao: string;
    titulo: string;
    texto?: string;
    link: string;
    destino: string;
  };
  /** A publicação mais recente deste tema aparece no Início; sem ela, o convite. */
  rede: {
    tema: Tema;
    titulo: string;
    link: string;
    convite: string;
    destino: string;
  };
}

export const TEXTOS_DOS_ALVOS: Record<Alvo, TextosDoAlvo> = {
  valor: {
    roadmap: 'Da pesquisa à negociação',
    frase: 'Primeiro, o seu lugar no mercado. Depois, os argumentos e o treino da conversa com quem decide.',
    etapas: [
      {
        titulo: 'Ver sua faixa salarial',
        descricao: 'Veja quanto o mercado paga pelo seu cargo no seu estado.',
        acao: 'Ver minha faixa',
        destino: '/mercado',
      },
      {
        titulo: 'Juntar seus argumentos',
        descricao: 'Com o Oráculo, transforme suas entregas em números para a conversa.',
        acao: 'Juntar argumentos',
        destino: '/oraculo',
      },
      {
        titulo: 'Treinar a negociação',
        descricao: 'Simule a conversa com quem decide e receba retorno na hora.',
        acao: 'Treinar a conversa',
        destino: '/oraculo',
      },
    ],
    dica: {
      secao: 'Salários & Mercado',
      titulo: 'Seu lugar no mercado',
      link: 'Abrir Salários e Mercado',
      destino: '/mercado',
    },
    rede: {
      tema: 'carreira',
      titulo: 'Quem já negociou',
      link: 'Ler na Rede Artemis',
      convite:
        'Pergunte na Rede Artemis como outras mulheres negociaram o salário. Quem já passou por isso costuma responder.',
      destino: CAMINHO_DA_REDE,
    },
  },
  oportunidade: {
    roadmap: 'Do currículo à candidatura',
    frase: 'Com o seu currículo guardado, o Oráculo procura o que combina com o seu momento.',
    etapas: [
      {
        titulo: 'Guardar seu currículo',
        descricao: 'O Oráculo lê o PDF ou a foto, e você confere antes de guardar.',
        acao: 'Enviar meu currículo',
        destino: '/oraculo',
      },
      {
        titulo: 'Perguntar por bolsas e programas',
        descricao: 'Programas abertos para mulheres em STEM, com as fontes.',
        acao: 'Perguntar ao Oráculo',
        destino: '/oraculo',
      },
      {
        titulo: 'Preparar a candidatura',
        descricao: 'Ajuste o currículo para a oportunidade escolhida.',
        acao: 'Preparar candidatura',
        destino: '/oraculo',
      },
    ],
    dica: {
      secao: 'Oráculo de Carreira',
      titulo: 'Por que o currículo primeiro',
      texto:
        'Com ele, a busca usa o que você já fez, não só o cargo. Ele fica na sua conta, e você apaga quando quiser.',
      link: 'Abrir o Oráculo',
      destino: '/oraculo',
    },
    rede: {
      tema: 'mentoria',
      titulo: 'Quem já achou uma bolsa',
      link: 'Ler na Rede Artemis',
      convite:
        'Pergunte na Rede Artemis onde outras mulheres acharam bolsas, estágios e programas como o que você procura.',
      destino: CAMINHO_DA_REDE,
    },
  },
  proximo_passo: {
    roadmap: 'Da ideia ao primeiro passo',
    frase: 'Um plano curto: onde você quer chegar, o que cada caminho paga e o primeiro passo, com data.',
    etapas: [
      {
        titulo: 'Contar onde quer chegar',
        descricao: 'Uma conversa com o Oráculo sobre crescer, se especializar ou mudar de área.',
        acao: 'Conversar com o Oráculo',
        destino: '/oraculo',
      },
      {
        titulo: 'Comparar os caminhos',
        descricao: 'O salário de cada caminho no seu estado, lado a lado.',
        acao: 'Comparar caminhos',
        destino: '/mercado',
      },
      {
        titulo: 'Escolher o primeiro passo',
        descricao: 'Um curso, um projeto ou uma conversa, com data marcada.',
        acao: 'Escolher o passo',
        destino: '/oraculo',
      },
    ],
    dica: {
      secao: 'Oráculo de Carreira',
      titulo: 'Como o plano nasce',
      texto: 'O Oráculo parte do seu perfil e do seu currículo, e cita de onde vem cada número.',
      link: 'Abrir o Oráculo',
      destino: '/oraculo',
    },
    rede: {
      tema: 'trocas',
      titulo: 'Quem já mudou de área',
      link: 'Ver as respostas na Rede',
      convite: 'Pergunte na Rede Artemis como outras mulheres cresceram, se especializaram ou mudaram de área.',
      destino: CAMINHO_DA_REDE,
    },
  },
};

export const TITULO_DO_CONVITE = 'Conecte-se com mulheres de STEM';
export const LINK_DO_CONVITE = 'Fazer uma pergunta na Rede';
