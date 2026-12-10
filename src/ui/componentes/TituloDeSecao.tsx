import { Icone } from './Icone';

interface PropsDoTitulo {
  titulo: string;
  sobretitulo?: string;
  descricao?: string;
  nivel?: 1 | 2 | 3;
  /** Troca o tamanho e a entrelinha do título, quando a tela pede um tamanho do protótipo (ex.: `text-[2.75rem] leading-[1.05]`). */
  tamanho?: string;
}

const TAMANHO_POR_NIVEL = {
  1: 'text-4xl sm:text-5xl',
  2: 'text-3xl',
  3: 'text-2xl',
} as const;

/**
 * Título com sobretítulo e descrição opcionais, como no protótipo. No nível 1 é o título da tela e
 * aceita foco por programa (tabIndex -1), para onde `useTrocaDeTela` leva o foco ao trocar de tela.
 */
export function TituloDeSecao({ titulo, sobretitulo, descricao, nivel = 1, tamanho }: PropsDoTitulo) {
  const Titulo = `h${nivel}` as const;
  return (
    <div className="flex flex-col gap-3">
      {sobretitulo && (
        <p className="flex items-center gap-2 text-sm font-bold tracking-widest text-acao-texto uppercase">
          <Icone nome="oraculo" tamanho={16} />
          {sobretitulo}
        </p>
      )}
      <Titulo
        tabIndex={nivel === 1 ? -1 : undefined}
        className={`font-titulo font-normal text-titulo outline-none ${tamanho ?? `leading-none ${TAMANHO_POR_NIVEL[nivel]}`}`}
      >
        {titulo}
      </Titulo>
      {descricao && <p className="max-w-160 leading-relaxed text-texto-suave">{descricao}</p>}
    </div>
  );
}
