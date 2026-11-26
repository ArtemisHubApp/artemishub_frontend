import { NavLink } from 'react-router';
import type { Aba } from '../navegacao/abas';
import { classesDoItem } from '../navegacao/classesDoItem';
import { Icone } from './Icone';

interface PropsDaNavegacaoInferior {
  abas: readonly Aba[];
  rotulo?: string;
}

const classesDoItemInferior = classesDoItem('inferior');

/** Navegação do celular e do tablet (até 1023 px): cartão flutuante acima da área segura. */
export function NavegacaoInferior({ abas, rotulo = 'Navegação principal' }: PropsDaNavegacaoInferior) {
  return (
    <nav
      aria-label={rotulo}
      className="fixed inset-x-seguro bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-10 mx-auto max-w-xl rounded-cartao bg-superficie p-1.5 shadow-flutuante"
    >
      {/* Largura conforme o nome ("Academia" não cabe num quinto de 320 px); com fonte ampliada, encolhem até 44 px. */}
      <ul className="flex gap-1">
        {abas.map((aba) => (
          <li key={aba.caminho} className="min-w-[44px] flex-auto">
            <NavLink to={aba.caminho} className={classesDoItemInferior}>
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
