import type { ReactNode } from 'react';
import { Route, Routes, useSearchParams } from 'react-router';
import { Estrutura } from '../componentes/Estrutura';
import { EstruturaPublica } from '../componentes/EstruturaPublica';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { ABAS } from '../navegacao/abas';
import { EmBreve } from '../telas/EmBreve';
import { Catalogo } from './Catalogo';
import { TemaFixo } from './TemaFixo';

/** A moldura no tema do endereço (`?tema=escuro`), seja qual for o tema do app: o catálogo mostra as duas. */
function NoTemaDoEndereco({ children }: { children: ReactNode }) {
  const [busca] = useSearchParams();
  const tema = busca.get('tema') === 'escuro' ? 'escuro' : 'claro';
  return (
    <TemaFixo tema={tema}>
      <div data-tema={tema} className="flex min-h-dvh flex-col bg-fundo text-texto">
        {children}
      </div>
    </TemaFixo>
  );
}

/** O catálogo e as molduras de página inteira que ele mostra em iframe, sem precisar de sessão. */
export function RotasDoCatalogo() {
  return (
    <Routes>
      <Route index element={<Catalogo />} />
      <Route
        path="estrutura"
        element={
          <NoTemaDoEndereco>
            <Estrutura abas={ABAS} titulo="Rede Artemis" iniciais="LS">
              <EmBreve nome="Rede Artemis" />
            </Estrutura>
          </NoTemaDoEndereco>
        }
      />
      <Route
        path="estrutura-publica"
        element={
          <NoTemaDoEndereco>
            <EstruturaPublica>
              <TituloDeSecao titulo="Título" descricao="Conteúdo de uma tela sem menu." />
            </EstruturaPublica>
          </NoTemaDoEndereco>
        }
      />
    </Routes>
  );
}
