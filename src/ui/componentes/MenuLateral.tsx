import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { CAMINHO_DO_INICIO, type Aba } from '../navegacao/abas';
import { classesDoItem } from '../navegacao/classesDoItem';
import { Icone } from './Icone';
import { Marca } from './Marca';

interface PropsDoMenuLateral {
  abas: readonly Aba[];
  rotulo?: string;
  /** Vai para o fim do menu. */
  rodape?: ReactNode;
}

const classesDoItemLateral = classesDoItem('lateral');

/** Menu do computador (1024 px ou mais), com os nomes completos das abas. */
export function MenuLateral({ abas, rotulo = 'Navegação principal', rodape }: PropsDoMenuLateral) {
  return (
    <nav
      aria-label={rotulo}
      className="sticky top-0 flex max-h-dvh w-72 shrink-0 flex-col gap-9 overflow-y-auto border-r border-borda bg-superficie py-6 pr-5 pl-[max(1.25rem,env(safe-area-inset-left))]"
    >
      <Link to={CAMINHO_DO_INICIO} aria-label="Artemis Hub, ir para o início" className="w-fit rounded-campo px-2">
        <Marca />
      </Link>
      <ul className="flex flex-col gap-1.5">
        {abas.map((aba) => (
          <li key={aba.caminho}>
            <NavLink to={aba.caminho} className={classesDoItemLateral}>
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
      {rodape && <div className="mt-auto">{rodape}</div>}
    </nav>
  );
}
