import { AvisoAnunciado } from './AvisoAnunciado';
import { Botao } from './Botao';

/** Há versão nova do app: avisa no topo, sem mover o foco, e espera ela pedir. */
export function AvisoDeNovaVersao({ aoAtualizar }: { aoAtualizar: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-seguro pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 text-center">
      <AvisoAnunciado texto="Há uma versão nova do Artemis. Ao atualizar, a tela recarrega." />
      <Botao variante="contorno" onClick={aoAtualizar}>
        Atualizar agora
      </Botao>
    </div>
  );
}
