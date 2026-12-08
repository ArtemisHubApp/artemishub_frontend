import { AvisoAnunciado } from './AvisoAnunciado';
import { Botao } from './Botao';

/** Há versão nova do app: avisa no topo, sem mover o foco, e espera ela pedir. */
export function AvisoDeNovaVersao({ aoAtualizar }: { aoAtualizar: () => void }) {
  return (
    <section
      aria-label="Atualização do app"
      className="flex items-center justify-center gap-3 px-seguro pt-[max(0.5rem,env(safe-area-inset-top))] pb-2"
    >
      {/* Uma linha só, compacta: em tela baixa, um aviso alto empurraria o campo do chat para trás da navegação. */}
      <div className="min-w-0 flex-1 text-base leading-tight sm:flex-none">
        <AvisoAnunciado texto="Há uma versão nova do Artemis. Ao atualizar, a tela recarrega." />
      </div>
      <Botao variante="contorno" onClick={aoAtualizar}>
        Atualizar
      </Botao>
    </section>
  );
}
