import { useTema } from '../../aplicacao/tema/TemaProvider';
import { alternar } from '../../dominio/tema';
import { Icone } from './Icone';

/** Atalho do topo: troca direto entre claro e escuro. A escolha fina (Automático) fica em Minha conta. */
export function BotaoDoTema() {
  const { tema, escolher } = useTema();
  const escuro = tema === 'escuro';
  return (
    <button
      type="button"
      onClick={() => escolher(alternar(tema))}
      aria-label={escuro ? 'Ativar modo claro' : 'Ativar modo escuro'}
      className="grid size-11 shrink-0 place-items-center rounded-pilula border border-borda-campo text-marca hover:bg-superficie-suave motion-safe:transition-colors"
    >
      <Icone nome={escuro ? 'sol' : 'lua'} />
    </button>
  );
}
