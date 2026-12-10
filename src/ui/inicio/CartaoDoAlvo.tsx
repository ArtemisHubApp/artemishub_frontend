import { usePerfilDaConta } from '../../aplicacao/perfil/PerfilDaConta';
import { usePlano } from '../../aplicacao/plano/PlanoDaConta';
import { ALVOS } from '../../dominio/perfil';
import { estadosDoAlvo } from '../../dominio/plano';

/** No menu lateral: o alvo ativo e quantas etapas já estão feitas. Só com alvo e plano carregados. */
export function CartaoDoAlvo() {
  const { estado: perfil } = usePerfilDaConta();
  const { estado: plano } = usePlano();
  if (perfil.carga !== 'pronta' || plano.carga !== 'pronta' || !perfil.perfil.alvo) return null;
  const alvo = perfil.perfil.alvo;
  const estados = estadosDoAlvo(alvo, plano.etapas);
  const feitas = estados.filter((estado) => estado === 'concluida').length;
  const rotulo = ALVOS.find((a) => a.codigo === alvo)?.rotulo ?? '';
  return (
    <section aria-label="Alvo ativo" className="mb-3 flex flex-col gap-2 rounded-campo bg-superficie-suave p-4">
      <p className="text-xs font-extrabold tracking-widest text-acao-texto uppercase">Alvo ativo</p>
      <p className="font-bold text-marca">{rotulo}</p>
      {/* A barra repete o texto para quem vê; o leitor de tela já leu "N de 3". */}
      <span aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-pilula bg-grafico-trilho">
        <span
          data-progresso
          className="block h-full rounded-pilula bg-grafico-forte"
          style={{ width: `${(feitas / estados.length) * 100}%` }}
        />
      </span>
      <p className="text-sm text-texto-suave">
        {feitas} de {estados.length}
      </p>
    </section>
  );
}
