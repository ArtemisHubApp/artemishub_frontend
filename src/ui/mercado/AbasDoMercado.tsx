import { useLocation } from 'react-router';
import { Pilula } from '../componentes/Pilula';
import { CAMINHO_DAS_VAGAS, CAMINHO_DO_MERCADO } from '../navegacao/abas';

const ABAS_DO_MERCADO = [
  { caminho: CAMINHO_DO_MERCADO, nome: 'Salários' },
  { caminho: CAMINHO_DAS_VAGAS, nome: 'Vagas' },
] as const;

/** Salários e Vagas, em pílulas de navegação; o menu continua com um item só, "Salários & Mercado". */
export function AbasDoMercado() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Seções de Salários & Mercado" className="flex flex-wrap gap-2.5">
      {ABAS_DO_MERCADO.map(({ caminho, nome }) => (
        <Pilula key={caminho} para={caminho} ligada={pathname === caminho}>
          {nome}
        </Pilula>
      ))}
    </nav>
  );
}
