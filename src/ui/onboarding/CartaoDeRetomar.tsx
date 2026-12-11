import { useState } from 'react';
import { Link } from 'react-router';
import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { faltam, TOTAL_DE_PERGUNTAS } from '../../dominio/perfil';
import { Icone } from '../componentes/Icone';
import { CAMINHO_DO_ONBOARDING } from '../navegacao/caminhos';

// Só um indicador, sem dado pessoal: o convite a recomeçar volta numa sessão nova.
const CHAVE_DISPENSADO = 'artemis:recomecar-dispensado';

// Navegador com o armazenamento bloqueado lança erro: sem ele, o convite só some até a página recarregar.
function jaDispensou(): boolean {
  try {
    return sessionStorage.getItem(CHAVE_DISPENSADO) === '1';
  } catch {
    return false;
  }
}

function lembrarQueDispensou() {
  try {
    sessionStorage.setItem(CHAVE_DISPENSADO, '1');
  } catch {
    // Sem armazenamento, o estado do componente já esconde o cartão.
  }
}

/**
 * No Início: ela deixou o onboarding para depois e ainda falta alguma pergunta ("Complete seu perfil"), ou apagou
 * as respostas e o perfil está vazio ("Quer recomeçar"). O backend não deixa o onboarding voltar atrás, então
 * o convite vem das respostas que faltam, não do estado.
 */
export function CartaoDeRetomar() {
  const { estado } = usePerfilDaConta();
  const [dispensado, setDispensado] = useState(jaDispensou);
  if (estado.carga !== 'pronta') return null;
  const { perfil } = estado;
  const quantas = faltam(perfil);
  if (quantas === 0) return null;
  const recomecando = perfil.onboarding === 'concluido' && quantas === TOTAL_DE_PERGUNTAS;
  if (perfil.onboarding !== 'dispensado' && !recomecando) return null;
  if (recomecando && dispensado) return null;
  const preenchido = ((TOTAL_DE_PERGUNTAS - quantas) / TOTAL_DE_PERGUNTAS) * 100;
  return (
    <div className="relative w-full max-w-md">
      <Link
        to={CAMINHO_DO_ONBOARDING}
        className={
          'flex w-full items-center justify-between gap-4 rounded-cartao border border-borda bg-superficie p-5 shadow-cartao ring-1 ring-inset ring-borda-peca transition-colors duration-(--duracao-estado) ease-(--ease-saida) hover:bg-superficie-suave' +
          // O botão de dispensar ocupa o canto de cima: o texto não passa por baixo dele.
          (recomecando ? ' pr-14' : '')
        }
      >
        <span className="min-w-0 flex-1">
          <span className="block font-titulo text-2xl text-titulo-marca">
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
            <span aria-hidden="true" className="mt-3 block h-1.5 w-full overflow-hidden rounded-pilula bg-grafico-trilho">
              <span data-progresso className="block h-full rounded-pilula bg-grafico-forte" style={{ width: `${preenchido}%` }} />
            </span>
          )}
        </span>
        <svg aria-hidden="true" viewBox="0 0 24 20" className={'h-4 w-5 shrink-0 text-acao-texto' + (recomecando ? ' self-end' : '')}>
          <path d="M2 10h18M13 3l8 7-8 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </Link>
      {recomecando && (
        <button
          type="button"
          aria-label="Dispensar o convite para recomeçar o perfil"
          onClick={(evento) => {
            lembrarQueDispensou();
            setDispensado(true);
            // O botão sai da tela com o foco nele: leva o foco ao conteúdo para não o perder.
            evento.currentTarget.closest('main')?.focus();
          }}
          className="absolute top-1 right-1 grid size-11 place-items-center rounded-pilula text-texto-suave hover:bg-superficie-suave"
        >
          <Icone nome="fechar" tamanho={18} />
        </button>
      )}
    </div>
  );
}
