import { Link } from 'react-router';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { faltam } from '../../dominio/perfil';
import { CAMINHO_DO_ONBOARDING } from '../navegacao/caminhos';

/** No Início, quando ela deixou o onboarding para depois e ainda falta alguma pergunta. */
export function CartaoDeRetomar() {
  const { estado } = usePerfilDaConta();
  if (estado.carga !== 'pronta' || estado.perfil.onboarding !== 'dispensado') return null;
  const quantas = faltam(estado.perfil);
  if (quantas === 0) return null;
  return (
    <Link
      to={CAMINHO_DO_ONBOARDING}
      className="flex w-full max-w-md items-center justify-between gap-4 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao transition-colors duration-(--duracao-estado) ease-(--ease-saida) hover:bg-superficie-suave"
    >
      <span>
        <span className="block font-titulo text-2xl text-marca">Complete seu perfil</span>
        <span className="text-texto-suave">{quantas === 1 ? 'falta 1 pergunta' : `faltam ${quantas} perguntas`}</span>
      </span>
      <svg aria-hidden="true" viewBox="0 0 24 20" className="h-4 w-5 shrink-0 text-acao">
        <path d="M2 10h18M13 3l8 7-8 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </Link>
  );
}
