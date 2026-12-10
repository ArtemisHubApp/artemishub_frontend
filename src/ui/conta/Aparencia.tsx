import { useTema } from '../../aplicacao/tema/TemaProvider';
import { PREFERENCIAS, type Preferencia } from '../../dominio/tema';
import { Cartao } from '../componentes/Cartao';
import { Opcoes } from '../componentes/Opcoes';

const ROTULOS: Readonly<Record<Preferencia, string>> = { automatico: 'Automático', claro: 'Claro', escuro: 'Escuro' };
const OPCOES = PREFERENCIAS.map((codigo) => ({ codigo, rotulo: ROTULOS[codigo] }));

/** Tema do app em Minha conta. Muda na hora e fica no aparelho, sem ir à API. */
export function Aparencia() {
  const { preferencia, escolher } = useTema();
  return (
    <Cartao>
      <h2 className="text-lg font-bold">Aparência</h2>
      <Opcoes
        legenda="Aparência"
        legendaEscondida
        dica="Automático segue o tema do seu celular ou computador."
        opcoes={OPCOES}
        selecionadas={[preferencia]}
        multipla={false}
        nome="tema"
        formato="pilulas"
        aoMudar={([escolhida]) => escolhida && escolher(escolhida)}
      />
    </Cartao>
  );
}
