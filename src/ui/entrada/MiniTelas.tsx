import type { ReactNode } from 'react';
import type { ChaveDoDestaque } from './destaques';

interface PropsDaMiniTela {
  chave: ChaveDoDestaque;
  /** Versão do celular: textos mais curtos. */
  compacta: boolean;
}

/** Os valores e o post são inventados; a etiqueta diz isso a quem vê. */
function Moldura({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="flex flex-col items-start gap-3">
      <span className="rounded-pilula bg-destaque px-3 py-1 text-xs font-bold text-marca">Exemplo</span>
      {children}
    </div>
  );
}

const CARTAO = 'flex w-full flex-col gap-2 rounded-campo border border-borda bg-superficie p-4 text-texto';

function Salarios({ compacta }: { compacta: boolean }) {
  return (
    <div className={CARTAO}>
      <span className="text-sm text-texto-suave">Analista de dados · Bahia</span>
      <span className="font-titulo text-4xl text-acao">R$ 4.800</span>
      {!compacta && <span className="text-sm text-texto-suave">mediana do cargo</span>}
      <div className="h-2.5 rounded-pilula bg-linear-to-r from-destaque via-faixa-meio to-faixa-fim" />
      <span className="text-sm">
        {compacta ? 'R$ 3.900 a R$ 6.200 · RAIS' : 'Metade ganha entre R$ 3.900 e R$ 6.200 · RAIS'}
      </span>
    </div>
  );
}

function Oraculo({ compacta }: { compacta: boolean }) {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="self-end rounded-campo bg-destaque px-4 py-2 text-sm text-texto">
        Quanto posso pedir de reajuste?
      </div>
      <div className={`${CARTAO} text-sm`}>
        <span>
          {compacta
            ? 'A faixa vai de R$ 3.900 a R$ 6.200. Pedir perto do topo é razoável com suas entregas.'
            : 'Para analista de dados na Bahia, a faixa vai de R$ 3.900 a R$ 6.200. Pedir perto do topo é razoável se você mostrar suas entregas.'}
        </span>
        <span className="font-bold text-marca">Fonte 1 · RAIS</span>
      </div>
    </div>
  );
}

function Rede({ compacta }: { compacta: boolean }) {
  return (
    <div className={CARTAO}>
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-pilula bg-marca font-bold text-texto-sobre-acao">
          A
        </span>
        <span className="flex flex-col text-sm">
          <strong>Ana</strong>
          <span className="text-texto-suave">Dados e IA</span>
        </span>
        {!compacta && (
          <span className="ml-auto rounded-pilula bg-superficie-suave px-2 py-0.5 text-xs font-bold text-marca">
            Carreira
          </span>
        )}
      </div>
      <span className="text-sm">
        {compacta
          ? 'Consegui um reajuste levando a faixa da RAIS e minhas entregas em números.'
          : 'Consegui um reajuste levando a faixa da RAIS e minhas entregas em números para a conversa.'}
      </span>
      {!compacta && <span className="text-xs text-texto-suave">12 curtidas · 2 comentários</span>}
    </div>
  );
}

const GARANTIAS = [
  'Você confere o currículo antes de guardar',
  'Dados sensíveis só com seu consentimento',
  'Apague sua conta e tudo vai junto',
];

function Dados() {
  return (
    <ul className="flex w-full flex-col gap-3">
      {GARANTIAS.map((garantia) => (
        <li key={garantia} className={`${CARTAO} flex-row items-center gap-3 text-sm`}>
          <span className="flex size-6 shrink-0 items-center justify-center rounded-pilula bg-marca text-texto-sobre-acao">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          {garantia}
        </li>
      ))}
    </ul>
  );
}

/** Mini tela de um destaque: HTML e tokens, sem imagem, escondida do leitor de tela. */
export function MiniTela({ chave, compacta }: PropsDaMiniTela) {
  return (
    <Moldura>
      {chave === 'salarios' && <Salarios compacta={compacta} />}
      {chave === 'oraculo' && <Oraculo compacta={compacta} />}
      {chave === 'rede' && <Rede compacta={compacta} />}
      {chave === 'dados' && <Dados />}
    </Moldura>
  );
}
