import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';
import { CAMINHO_DO_INICIO, type Aba } from '../navegacao/abas';
import { useTelaLarga } from '../navegacao/useTelaLarga';
import { useTeclado } from '../navegacao/useTeclado';
import { AtalhoDaConta } from './AtalhoDaConta';
import { BotaoDoTema } from './BotaoDoTema';
import { Marca } from './Marca';
import { MenuLateral } from './MenuLateral';
import { NavegacaoInferior } from './NavegacaoInferior';

interface PropsDaEstrutura {
  abas: readonly Aba[];
  titulo: string;
  /** Iniciais do avatar que leva a Minha conta. */
  iniciais: string;
  /** Vai no fim do menu lateral, acima do atalho da conta (o cartão do alvo). */
  cartaoDoMenu?: ReactNode;
  children: ReactNode;
}

const PULAR =
  'sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:rounded-pilula ' +
  'focus:bg-acao focus:px-5 focus:py-3 focus:font-bold focus:text-texto-sobre-acao';

/** Espaço da navegação inferior no fim do conteúdo; sem ela (teclado aberto), não sobra vão entre o campo e o teclado. */
const RESERVA_DA_NAVEGACAO = 'pb-[calc(var(--spacing-navegacao)+env(safe-area-inset-bottom))]';

/** Moldura das telas logadas: menu lateral no computador ou navegação inferior (fora com o teclado aberto), nunca os dois. */
export function Estrutura({ abas, titulo, iniciais, cartaoDoMenu, children }: PropsDaEstrutura) {
  const telaLarga = useTelaLarga();
  const teclado = useTeclado();
  // Com o teclado aberto, a navegação sairia no meio da conversa, e o campo de pergunta sobe até o teclado (rodape-do-chat).
  const comTeclado = !telaLarga && teclado.aberto;
  const fundoDoChat = comTeclado ? ({ '--fundo-do-chat': `${teclado.sobreposicao}px` } as CSSProperties) : undefined;
  return (
    <div className="flex flex-1" style={fundoDoChat} data-teclado={comTeclado || undefined}>
      <a href="#conteudo" className={PULAR}>
        Pular para o conteúdo
      </a>
      {telaLarga && (
        <MenuLateral
          abas={abas}
          rodape={
            <>
              {cartaoDoMenu}
              <AtalhoDaConta iniciais={iniciais} formato="lateral" />
            </>
          }
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {telaLarga ? (
          <header className="flex min-h-16 items-center justify-between gap-4 border-b border-borda px-seguro">
            <p className="flex items-center gap-2 text-sm text-texto-suave">
              <span>Artemis Hub</span>
              <span aria-hidden="true">›</span>
              <strong className="text-marca">{titulo}</strong>
            </p>
            <BotaoDoTema />
          </header>
        ) : (
          <header className="flex min-h-14 items-center justify-between gap-3 border-b border-borda bg-superficie px-seguro pt-[env(safe-area-inset-top)]">
            <Link to={CAMINHO_DO_INICIO} aria-label="Artemis Hub, ir para o início" className="rounded-campo">
              <Marca tamanho="pequena" />
            </Link>
            <span className="flex items-center gap-2">
              <BotaoDoTema />
              <AtalhoDaConta iniciais={iniciais} formato="topo" />
            </span>
          </header>
        )}
        <main
          id="conteudo"
          tabIndex={-1}
          className={`flex w-full flex-1 flex-col px-seguro pt-6 outline-none lg:pt-9 lg:pb-12 ${comTeclado ? 'pb-4' : RESERVA_DA_NAVEGACAO}`}
        >
          {/* A única regra de largura das telas: uma coluna centralizada, no eixo da navegação inferior. */}
          <div className="mx-auto flex w-full max-w-400 flex-1 flex-col">{children}</div>
        </main>
      </div>
      {!telaLarga && !comTeclado && <NavegacaoInferior abas={abas} />}
    </div>
  );
}
