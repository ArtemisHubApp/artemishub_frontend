import { NavLink } from 'react-router';
import type { Aba } from '../abas';
import { Icone } from './Icone';

interface PropsDaNavegacaoInferior {
  abas: readonly Aba[];
}

function classesDoItem({ isActive }: { isActive: boolean }): string {
  const estado = isActive ? 'bg-acao text-texto-sobre-acao' : 'text-marca hover:bg-fundo';
  return `flex min-h-14 flex-col items-center justify-center gap-1 rounded-campo px-0.5 text-xs font-bold motion-safe:transition-colors ${estado}`;
}

/** Navegação do celular e do tablet (até 1023 px): cartão flutuante acima da área segura. */
export function NavegacaoInferior({ abas }: PropsDaNavegacaoInferior) {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-10 mx-auto max-w-xl rounded-cartao bg-superficie p-1.5 shadow-flutuante"
    >
      <ul className="grid grid-cols-5 gap-1">
        {abas.map((aba) => (
          <li key={aba.caminho}>
            <NavLink to={aba.caminho} className={classesDoItem}>
              <Icone nome={aba.icone} />
              <span>
                {aba.nomeCurto}
                {aba.emBreve && <span className="sr-only">, em breve</span>}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
