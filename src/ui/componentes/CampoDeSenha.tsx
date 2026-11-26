import { useEffect, useRef, useState, type InputHTMLAttributes } from 'react';
import { Campo } from './Campo';
import { Icone } from './Icone';

type PropsDoCampoDeSenha = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> & {
  rotulo: string;
  dica?: string;
  erro?: string;
};

/** Campo de senha com o olho para mostrar e ocultar. Começa oculta e volta a ocultar no envio. */
export function CampoDeSenha(props: PropsDoCampoDeSenha) {
  const [visivel, setVisivel] = useState(false);
  const olho = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const formulario = olho.current?.form;
    const ocultar = () => setVisivel(false);
    formulario?.addEventListener('submit', ocultar);
    return () => formulario?.removeEventListener('submit', ocultar);
  }, []);

  return (
    <Campo
      {...props}
      type={visivel ? 'text' : 'password'}
      // Visível, é um campo de texto: o teclado não pode corrigir nem mandar a senha ao corretor.
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      acessorio={
        <button
          ref={olho}
          type="button"
          aria-label="Mostrar senha"
          aria-pressed={visivel}
          // Com o mouse ou o dedo, o foco e o cursor ficam onde estavam.
          onMouseDown={(evento) => evento.preventDefault()}
          onClick={() => setVisivel((atual) => !atual)}
          className="flex size-11 items-center justify-center rounded-campo text-marca hover:bg-fundo"
        >
          <Icone nome={visivel ? 'olhoCortado' : 'olho'} />
        </button>
      }
    />
  );
}
