import { useEffect, useRef, useState } from 'react';
import { Icone } from './Icone';

interface Props {
  /** Nome acessível e texto de exemplo do campo. */
  rotulo: string;
  /** A busca que está na URL. */
  valor: string | undefined;
  aoBuscar: (busca: string) => void;
  tamanhoMaximo: number;
}

const ESPERA_MS = 300;

/** Campo de busca com a lupa: avisa 300 ms depois da última tecla (Enter avisa na hora); o ✕ limpa na hora. */
export function CampoDeBusca({ rotulo, valor, aoBuscar, tamanhoMaximo }: Props) {
  const [texto, setTexto] = useState(valor ?? '');
  const ultimaEnviada = useRef(valor);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);

  // A URL mudou por fora (publicou, limpou os filtros, voltou no histórico): o campo acompanha.
  useEffect(() => {
    if (valor === ultimaEnviada.current) return;
    ultimaEnviada.current = valor;
    setTexto(valor ?? '');
  }, [valor]);

  useEffect(() => () => clearTimeout(espera.current), []);

  function enviar(busca: string) {
    clearTimeout(espera.current);
    ultimaEnviada.current = busca.trim() || undefined;
    aoBuscar(busca);
  }

  function mudar(novo: string) {
    setTexto(novo);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => enviar(novo), ESPERA_MS);
  }

  return (
    <div className="relative min-w-0 flex-1">
      <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-texto-suave">
        <Icone nome="lupa" />
      </span>
      <input
        type="search"
        aria-label={rotulo}
        placeholder={rotulo}
        value={texto}
        maxLength={tamanhoMaximo}
        onChange={(evento) => mudar(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key === 'Enter') enviar(texto);
        }}
        className="min-h-12 w-full rounded-pilula border border-borda-campo bg-superficie pr-12 pl-12 text-base text-texto [&::-webkit-search-cancel-button]:hidden"
      />
      {texto && (
        <button
          type="button"
          aria-label="Limpar busca"
          onClick={() => {
            setTexto('');
            enviar('');
          }}
          className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-pilula text-marca hover:bg-superficie-suave"
        >
          <Icone nome="fechar" tamanho={18} />
        </button>
      )}
    </div>
  );
}
