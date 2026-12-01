import { useState } from 'react';
import { Botao } from '../componentes/Botao';
import { PainelLateral } from '../componentes/PainelLateral';

export function ExemploDePainel() {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Botao variante="contorno" onClick={() => setAberto(true)}>
        Abrir painel
      </Botao>
      {aberto && (
        <PainelLateral titulo="Título do painel" rotuloDeFechar="Fechar painel" aoFechar={() => setAberto(false)}>
          <p>Conteúdo.</p>
        </PainelLateral>
      )}
    </>
  );
}
