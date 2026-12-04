import { Link } from 'react-router';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { faltam, TOTAL_DE_PERGUNTAS } from '../../dominio/perfil';
import { CAMINHO_DO_ONBOARDING } from '../navegacao/caminhos';

/**
 * No Início: ela deixou o onboarding para depois e ainda falta alguma pergunta ("Complete seu perfil"), ou apagou
 * as respostas e o perfil está vazio ("Quer recomeçar"). O backend não deixa o onboarding voltar atrás, então
 * o convite vem das respostas que faltam, não do estado.
 */
export function CartaoDeRetomar() {
  const { estado } = usePerfilDaConta();
  if (estado.carga !== 'pronta') return null;
  const { perfil } = estado;
  const quantas = faltam(perfil);
  if (quantas === 0) return null;
  const recomecando = perfil.onboarding === 'concluido' && quantas === TOTAL_DE_PERGUNTAS;
  if (perfil.onboarding !== 'dispensado' && !recomecando) return null;
  const preenchido = ((TOTAL_DE_PERGUNTAS - quantas) / TOTAL_DE_PERGUNTAS) * 100;
  return (
    <Link
      to={CAMINHO_DO_ONBOARDING}
      className="flex w-full max-w-md items-center justify-between gap-4 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao transition-colors duration-(--duracao-estado) ease-(--ease-saida) hover:bg-superficie-suave"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-titulo text-2xl text-marca">
          {recomecando ? 'Quer recomeçar o seu perfil?' : 'Complete seu perfil'}
        </span>
        <span className="text-texto-suave">
          {recomecando
            ? 'Responda de novo e a Artemis volta a recomendar com o seu momento em mente.'
            : quantas === 1
              ? 'falta 1 pergunta'
              : `faltam ${quantas} perguntas`}
        </span>
        {!recomecando && (
          /* Repete o texto para quem vê; o leitor de tela já leu quantas faltam. */
          <span aria-hidden="true" className="mt-3 block h-1.5 w-full overflow-hidden rounded-pilula bg-destaque">
            <span data-progresso className="block h-full rounded-pilula bg-acao" style={{ width: `${preenchido}%` }} />
          </span>
        )}
      </span>
      <svg aria-hidden="true" viewBox="0 0 24 20" className="h-4 w-5 shrink-0 text-acao">
        <path d="M2 10h18M13 3l8 7-8 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </Link>
  );
}
