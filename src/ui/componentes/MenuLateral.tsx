import { NavLink } from 'react-router';
import type { Aba } from '../abas';
import { Icone } from './Icone';
import { Marca } from './Marca';

interface PropsDoMenuLateral {
  abas: readonly Aba[];
}

function classesDoItem({ isActive }: { isActive: boolean }): string {
  const estado = isActive ? 'bg-acao text-texto-sobre-acao' : 'text-marca hover:bg-fundo';
  return `flex min-h-12 items-center gap-3 rounded-campo px-4 py-3 text-sm font-bold motion-safe:transition-colors ${estado}`;
}

/** Menu do computador (1024 px ou mais), com os nomes completos das abas. */
export function MenuLateral({ abas }: PropsDoMenuLateral) {
  return (
    <div className="sticky top-0 flex h-dvh w-72 shrink-0 flex-col gap-9 overflow-y-auto border-r border-borda bg-superficie px-5 py-6">
      <div className="px-2">
        <Marca />
      </div>
      <nav aria-label="Navegação principal">
        <ul className="flex flex-col gap-1.5">
          {abas.map((aba) => (
            <li key={aba.caminho}>
              <NavLink to={aba.caminho} className={classesDoItem}>
                <Icone nome={aba.icone} />
                <span className="flex-1">{aba.nome}</span>
                {aba.emBreve && (
                  <>
                    <span className="sr-only">,</span>{' '}
                    <span className="rounded-pilula bg-fundo px-2 py-1 text-xs font-bold text-marca">em breve</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
