import type { Alvo } from '../../dominio/perfil';
import type { CodigoDeEtapa, EstadoDaEtapa, EtapaGuardada } from '../../dominio/plano';

export interface PortaPlano {
  /** Só as etapas com estado guardado; as outras valem `nao_iniciada`. */
  obter(): Promise<EtapaGuardada[]>;
  /** Rejeita com `ErroApi` se o backend recusar (422) ou não responder. */
  mudar(alvo: Alvo, etapa: CodigoDeEtapa, estado: EstadoDaEtapa): Promise<EtapaGuardada>;
}
