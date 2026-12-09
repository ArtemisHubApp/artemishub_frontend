import { useState } from 'react';
import { BotaoSalvar } from '../componentes/BotaoSalvar';
import { CampoDeBusca } from '../componentes/CampoDeBusca';
import { EtiquetaDoPrazo } from '../componentes/EtiquetaDoPrazo';
import { FiltroSuspenso } from '../componentes/FiltroSuspenso';
import { Pilula } from '../componentes/Pilula';
import type { ExemploDoCatalogo } from './tipos';

function PilulasDeExemplo() {
  const [ligada, setLigada] = useState(true);
  return (
    <div className="flex flex-wrap gap-2.5">
      <Pilula ligada={ligada} aoClicar={() => setLigada(!ligada)}>
        Só afirmativas
      </Pilula>
      <Pilula ligada={false} aoClicar={() => {}}>
        Desligada
      </Pilula>
      <Pilula para="/catalogo" ligada>
        Link atual
      </Pilula>
      <Pilula para="/catalogo/estrutura" ligada={false}>
        Outro link
      </Pilula>
    </div>
  );
}

function SalvarDeExemplo() {
  const [salvo, setSalvo] = useState(false);
  return <BotaoSalvar salvo={salvo} nome="o item de exemplo" aoClicar={() => setSalvo(!salvo)} />;
}

function FiltroDeExemplo() {
  const [modelos, setModelos] = useState(['remoto']);
  const [estado, setEstado] = useState<string[]>([]);
  return (
    <div className="flex min-h-56 flex-wrap items-start gap-2.5">
      <FiltroSuspenso
        rotulo="Modelo"
        opcoes={[
          { valor: 'remoto', rotulo: 'Remoto' },
          { valor: 'hibrido', rotulo: 'Híbrido' },
          { valor: 'presencial', rotulo: 'Presencial' },
        ]}
        escolhidos={modelos}
        aoMudar={setModelos}
      />
      <FiltroSuspenso
        rotulo="Estado"
        unico
        opcoes={[
          { valor: 'BA', rotulo: 'Bahia' },
          { valor: 'SP', rotulo: 'São Paulo' },
        ]}
        escolhidos={estado}
        aoMudar={setEstado}
      />
    </div>
  );
}

function BuscaDeExemplo() {
  const [busca, setBusca] = useState<string | undefined>(undefined);
  return (
    <div className="flex flex-col gap-2">
      <CampoDeBusca rotulo="Buscar no exemplo" valor={busca} aoBuscar={setBusca} tamanhoMaximo={100} />
      <p className="text-sm text-texto-suave">Buscou: {busca || 'nada ainda'}</p>
    </div>
  );
}

function PrazosDeExemplo() {
  return (
    <div className="flex flex-wrap gap-2.5">
      <EtiquetaDoPrazo prazo={{ urgente: true, texto: 'Fecha em 3 dias' }} />
      <EtiquetaDoPrazo prazo={{ urgente: false, texto: 'Inscrições até 20 dez' }} />
      <EtiquetaDoPrazo prazo={{ urgente: false, texto: 'Publicada há 6 dias' }} />
    </div>
  );
}

export const EXEMPLOS_DE_FILTROS: ExemploDoCatalogo[] = [
  {
    nome: 'Pilula',
    descricao:
      'Botão de ligar (aria-pressed) ou link de navegação (aria-current). Filtros da Rede, abas de Salários & Mercado.',
    exemplo: <PilulasDeExemplo />,
  },
  {
    nome: 'BotaoSalvar',
    descricao: 'Salvar e Salva, com o marcador; o nome do item entra no nome acessível.',
    exemplo: <SalvarDeExemplo />,
  },
  {
    nome: 'FiltroSuspenso',
    descricao:
      'Pílula que abre as opções; mostra quantas estão escolhidas. Escolha múltipla (Modelo) ou única (Estado).',
    exemplo: <FiltroDeExemplo />,
  },
  {
    nome: 'CampoDeBusca',
    descricao: 'Busca com a lupa e o ✕: avisa 300 ms depois da última tecla, ou na hora com Enter. Rede e Vagas.',
    exemplo: <BuscaDeExemplo />,
  },
  {
    nome: 'EtiquetaDoPrazo',
    descricao: 'O prazo sempre em texto; até 7 dias fica em vermelho (urgente), o resto neutro.',
    exemplo: <PrazosDeExemplo />,
  },
];
