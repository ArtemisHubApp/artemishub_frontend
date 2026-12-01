import { Route, Routes } from 'react-router';
import { Estrutura } from '../componentes/Estrutura';
import { EstruturaPublica } from '../componentes/EstruturaPublica';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import { ABAS } from '../navegacao/abas';
import { EmBreve } from '../telas/EmBreve';
import { Catalogo } from './Catalogo';

/** O catálogo e as molduras de página inteira que ele mostra em iframe, sem precisar de sessão. */
export function RotasDoCatalogo() {
  return (
    <Routes>
      <Route index element={<Catalogo />} />
      <Route
        path="estrutura"
        element={
          <Estrutura abas={ABAS} titulo="Rede Artemis" iniciais="LS">
            <EmBreve nome="Rede Artemis" />
          </Estrutura>
        }
      />
      <Route
        path="estrutura-publica"
        element={
          <EstruturaPublica>
            <TituloDeSecao titulo="Título" descricao="Conteúdo de uma tela sem menu." />
          </EstruturaPublica>
        }
      />
    </Routes>
  );
}
