import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { ABAS, CAMINHO_DO_ORACULO } from './navegacao/abas';
import { Estrutura } from './componentes/Estrutura';
import { EmBreve } from './telas/EmBreve';
import { Oraculo } from './telas/Oraculo';

/** Só no desenvolvimento: no build de produção o import some e o catálogo não é gerado. */
const Catalogo = import.meta.env.DEV
  ? lazy(() => import('./catalogo/Catalogo').then((modulo) => ({ default: modulo.Catalogo })))
  : null;

function TelasComAbas() {
  const { pathname } = useLocation();
  const atual = ABAS.find((aba) => pathname === aba.caminho || pathname.startsWith(`${aba.caminho}/`));
  return (
    <Estrutura abas={ABAS} titulo={atual?.nome ?? ''}>
      <Outlet />
    </Estrutura>
  );
}

export function App() {
  return (
    <Routes>
      {Catalogo && (
        <Route
          path="/catalogo"
          element={
            <Suspense>
              <Catalogo />
            </Suspense>
          }
        />
      )}
      <Route element={<TelasComAbas />}>
        <Route path={CAMINHO_DO_ORACULO} element={<Oraculo />} />
        {ABAS.filter((aba) => aba.emBreve).map((aba) => (
          <Route key={aba.caminho} path={aba.caminho} element={<EmBreve nome={aba.nome} />} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to={CAMINHO_DO_ORACULO} replace />} />
    </Routes>
  );
}
