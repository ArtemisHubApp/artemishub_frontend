import { useMemo, type ReactNode } from 'react';
import type { PortaDoTema } from '../../aplicacao/tema/PortaDoTema';
import { TemaProvider, useTema } from '../../aplicacao/tema/TemaProvider';
import type { Tema } from '../../dominio/tema';

/**
 * Um pedaço do catálogo preso num tema, para mostrar o claro e o escuro lado a lado: as peças que perguntam o tema
 * (a marca, o atalho) recebem este. Não grava nada nem mexe na página; as cores vêm do `data-tema` em volta.
 */
export function TemaFixo({ tema, children }: { tema: Tema; children: ReactNode }) {
  const porta = useMemo<PortaDoTema>(
    () => ({
      ler: () => tema,
      gravar: () => {},
      sistemaEscuro: () => false,
      observarSistema: () => () => {},
      observarOutraAba: () => () => {},
      aplicar: () => {},
    }),
    [tema],
  );
  return <TemaProvider porta={porta}>{children}</TemaProvider>;
}

/** A moldura de página inteira num iframe, no tema do pedaço do catálogo em que está. */
export function Moldura({ caminho, titulo, className, inert }: { caminho: string; titulo: string; className: string; inert?: boolean }) {
  const { tema } = useTema();
  return <iframe src={tema === 'escuro' ? `${caminho}?tema=escuro` : caminho} title={titulo} inert={inert} className={className} />;
}
