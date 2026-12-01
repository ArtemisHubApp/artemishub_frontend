import type { Usuaria } from '../../dominio/usuaria';

/**
 * Se a troca de conta foi percebida sem nada enviado, ou com algo que pode ter sido gravado: o nome, a
 * pergunta ou o currículo.
 */
export type ContaTrocadaComo = 'semGravar' | 'talvezGravado' | 'perguntaTalvezGravada' | 'curriculoTalvezGravado';

/** Por que o cookie pode estar valendo sem a tela mostrar a sessão. */
export type Duvida =
  /** A conferência falhou. */
  | { tipo: 'semConferir'; erro: unknown }
  /** A API já respondeu a um envio novo, mas o de antes segue sem conferência. */
  | { tipo: 'pendente' }
  /** O cookie é de uma conta com outro e-mail que não o enviado. */
  | { tipo: 'outraConta' };

export type Estado =
  | { fase: 'carregando' }
  | { fase: 'falha'; erro: unknown }
  /** `conferida`: ela pediu para verificar e não havia sessão. */
  | { fase: 'anonima'; motivo?: 'saiu' | 'expirou' | 'conferida'; duvida?: Duvida }
  /** `contaTrocada`: o cookie passou a ser de outra conta enquanto a tela estava aberta. */
  | { fase: 'logada'; usuaria: Usuaria; contaTrocada?: ContaTrocadaComo };

/**
 * Ela continua na tela em que está, e o app não afirma que não há sessão. Passe um objeto novo a cada
 * vez, para o aviso receber o foco mesmo com o mesmo texto.
 */
export const comDuvida =
  (duvida: Duvida) =>
  (atual: Estado): Estado => {
    if (atual.fase === 'logada') return atual;
    return { fase: 'anonima', motivo: atual.fase === 'anonima' ? atual.motivo : undefined, duvida };
  };

/** A API respondeu a um envio novo: o aviso de antes não pode continuar culpando a conexão. */
export const semCulparConexao = (atual: Estado): Estado =>
  atual.fase === 'anonima' && atual.duvida?.tipo === 'semConferir' ? { ...atual, duvida: { tipo: 'pendente' } } : atual;

/** A conferência respondeu que não há sessão: acaba a dúvida de antes. */
export const confirmarSemSessao = (atual: Estado): Estado =>
  atual.fase === 'anonima' && atual.duvida ? { fase: 'anonima', motivo: atual.motivo } : atual;
