import { useEffect, useState } from 'react';
import type { PortaDeAtualizacao } from '../../aplicacao/atualizacao/PortaDeAtualizacao';
import { AvisoDeNovaVersao } from '../componentes/AvisoDeNovaVersao';

/** Mostra o aviso quando há versão nova esperando. */
export function NovaVersao({ porta }: { porta: PortaDeAtualizacao }) {
  const [haVersaoNova, setHaVersaoNova] = useState(false);
  useEffect(() => porta.aoHaverVersaoNova(() => setHaVersaoNova(true)), [porta]);
  return haVersaoNova ? <AvisoDeNovaVersao aoAtualizar={() => porta.atualizar()} /> : null;
}
