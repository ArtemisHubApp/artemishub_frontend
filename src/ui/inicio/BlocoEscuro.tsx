import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { SobretituloDoBloco } from './SobretituloDoBloco';

interface Props {
  secao: string;
  titulo: string;
  carregando?: boolean;
  children?: ReactNode;
  link?: { rotulo: string; destino: string };
}

/** O bloco rosa de mercado/dica do Início (mesmo fundo do painel da Rede): o sobretítulo diz de que página ele vem. */
export function BlocoEscuro({ secao, titulo, carregando = false, children, link }: Props) {
  return (
    <section
      aria-labelledby="titulo-bloco-escuro"
      aria-busy={carregando || undefined}
      className="flex flex-col gap-3 rounded-cartao bg-superficie-suave p-5 text-texto sm:p-6"
    >
      <SobretituloDoBloco texto={secao} />
      <h2 id="titulo-bloco-escuro" className="font-titulo text-3xl leading-tight text-titulo-marca">
        {titulo}
      </h2>
      {carregando ? (
        <div aria-hidden="true" className="h-16 rounded-campo bg-destaque motion-safe:animate-pulse" />
      ) : (
        children
      )}
      {link && !carregando && (
        <Link
          to={link.destino}
          className="mt-auto inline-flex min-h-11 w-fit items-center font-bold text-acao-texto underline underline-offset-4"
        >
          {link.rotulo}
        </Link>
      )}
    </section>
  );
}
