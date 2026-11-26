import { Icone } from './Icone';

interface PropsDoTitulo {
  titulo: string;
  sobretitulo?: string;
  descricao?: string;
}

/** Título da tela (h1), com sobretítulo e descrição opcionais, como no protótipo. */
export function TituloDeSecao({ titulo, sobretitulo, descricao }: PropsDoTitulo) {
  return (
    <div className="flex flex-col gap-3">
      {sobretitulo && (
        <p className="flex items-center gap-2 text-xs font-bold tracking-widest text-acao uppercase">
          <Icone nome="oraculo" tamanho={16} />
          {sobretitulo}
        </p>
      )}
      <h1 className="font-titulo text-4xl leading-none font-normal text-acao sm:text-5xl">{titulo}</h1>
      {descricao && <p className="max-w-160 leading-relaxed text-texto-suave">{descricao}</p>}
    </div>
  );
}
