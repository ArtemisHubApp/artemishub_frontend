import { useEffect } from 'react';
import { Icone } from './Icone';

interface PropsDoToast {
  /** Vazia, o toast some; a região continua na página para o leitor de tela anunciar a próxima. */
  mensagem: string;
  aoFechar: () => void;
}

const PRAZO_EM_MS = 8000;

/**
 * Aviso passageiro de uma ação que deu certo ("Publicação feita."): aparece sobre a página, anunciado como
 * status, e some sozinho ou no ✕. Erros que pedem ação ficam no texto da tela, não aqui.
 */
export function Toast({ mensagem, aoFechar }: PropsDoToast) {
  useEffect(() => {
    if (!mensagem) return;
    const espera = setTimeout(aoFechar, PRAZO_EM_MS);
    return () => clearTimeout(espera);
  }, [mensagem, aoFechar]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-seguro bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center lg:bottom-8"
    >
      {mensagem && (
        <div className="pointer-events-auto flex items-center gap-2 rounded-pilula bg-marca-escura py-1 pr-1 pl-5 font-bold text-texto-sobre-acao shadow-flutuante motion-safe:animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both]">
          <span>{mensagem}</span>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={aoFechar}
            className="grid size-11 place-items-center rounded-pilula hover:bg-white/15"
          >
            <Icone nome="fechar" tamanho={18} />
          </button>
        </div>
      )}
    </div>
  );
}
