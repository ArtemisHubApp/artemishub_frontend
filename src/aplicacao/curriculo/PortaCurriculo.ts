import type { Curriculo, CurriculoConferido, Leitura } from '../../dominio/curriculo';

export interface PortaCurriculo {
  /** Lê o arquivo sem guardar nada; pode levar um minuto e meio. */
  ler(arquivo: Blob, signal: AbortSignal): Promise<Leitura>;
  salvar(curriculo: CurriculoConferido): Promise<void>;
  /** null quando não há currículo guardado. */
  obter(): Promise<Curriculo | null>;
  /** Também desliga o currículo em todas as conversas. */
  apagar(): Promise<void>;
}
