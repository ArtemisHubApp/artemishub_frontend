import type { ReactNode } from 'react';
import type { ChaveDoDestaque } from './destaques';

interface PropsDaMiniTela {
  chave: ChaveDoDestaque;
  /** Versão do celular (quadro 22): textos mais curtos e medidas menores. */
  compacta: boolean;
}

/**
 * Os valores e o post são inventados; a etiqueta diz isso a quem vê. Ela fica no canto do destaque que contém a
 * mini tela (o primeiro ancestral `relative`), na altura definida por `--exemplo-topo` e `--exemplo-lado`.
 */
function Moldura({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden="true" className="flex w-full justify-center">
      <span className="absolute top-(--exemplo-topo) right-(--exemplo-lado) rounded-pilula bg-destaque px-3 py-1 text-xs font-bold text-marca">
        Exemplo
      </span>
      {children}
    </div>
  );
}

/** Cartão creme sobre o painel marca, levemente girado, como nos quadros 21 e 22. */
function cartao(compacta: boolean, giro: string): string {
  const tamanho = compacta ? 'rounded-[1.25rem]' : 'max-w-115 rounded-cartao shadow-painel';
  return `flex w-full flex-col bg-fundo text-texto ${giro} ${tamanho}`;
}

function Faixa({ compacta }: { compacta: boolean }) {
  return (
    <div className={`relative ${compacta ? 'h-5.5' : 'h-7'}`}>
      <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-grafico-trilho" />
      <div
        className={`absolute top-1/2 left-[22%] w-[46%] -translate-y-1/2 rounded-pilula bg-faixa-meio ${compacta ? 'h-2.5' : 'h-3'}`}
      />
      <div className="absolute inset-y-0 left-[40%] w-0.75 bg-grafico-forte" />
    </div>
  );
}

function Salarios({ compacta }: { compacta: boolean }) {
  const pequeno = compacta ? 'text-[0.8125rem]' : 'text-sm';
  return (
    <div className={`${cartao(compacta, 'rotate-[-1.5deg]')} ${compacta ? 'gap-2 p-4.5' : 'gap-4 p-7'}`}>
      <span className={`font-bold text-texto-suave ${pequeno}`}>Analista de dados · Bahia</span>
      <span className={`font-titulo leading-none text-titulo ${compacta ? 'text-[1.875rem]' : 'text-[2.5rem]'}`}>
        R$ 4.800
      </span>
      {!compacta && <span className="text-[0.9375rem] text-texto-suave">mediana do cargo</span>}
      <Faixa compacta={compacta} />
      <span className={`text-texto-suave ${pequeno}`}>
        {compacta ? 'R$ 3.900 a R$ 6.200 · RAIS' : 'Metade ganha entre R$ 3.900 e R$ 6.200 · RAIS'}
      </span>
    </div>
  );
}

function Oraculo({ compacta }: { compacta: boolean }) {
  return (
    <div className={`flex w-full flex-col ${compacta ? 'gap-2.5' : 'max-w-115 gap-3.5'}`}>
      <div
        className={`self-end rounded-[1.125rem_1.125rem_0.375rem_1.125rem] bg-acao text-texto-sobre-acao ${compacta ? 'px-4 py-2.5 text-sm' : 'max-w-[78%] px-5 py-4 text-[1.0625rem] leading-[1.45] shadow-painel'}`}
      >
        Quanto posso pedir de reajuste?
      </div>
      <div
        className={`flex flex-col self-start rounded-[1.125rem_1.125rem_1.125rem_0.375rem] bg-fundo text-texto ${compacta ? 'gap-2 px-4 py-3 text-sm leading-[1.45]' : 'max-w-[88%] gap-3 px-5 py-4.5 text-[1.0625rem] leading-normal shadow-painel'}`}
      >
        <span>
          {compacta
            ? 'A faixa vai de R$ 3.900 a R$ 6.200. Pedir perto do topo é razoável com suas entregas.'
            : 'Para analista de dados na Bahia, a faixa vai de R$ 3.900 a R$ 6.200. Pedir perto do topo é razoável se você mostrar suas entregas.'}
        </span>
        <span
          className={`self-start rounded-pilula bg-superficie-suave font-extrabold text-marca ${compacta ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-[0.8125rem]'}`}
        >
          Fonte 1 · RAIS
        </span>
      </div>
    </div>
  );
}

function Rede({ compacta }: { compacta: boolean }) {
  return (
    <div className={`${cartao(compacta, 'rotate-[1.5deg]')} ${compacta ? 'gap-2.5 p-4' : 'gap-3.5 p-6'}`}>
      <div className={`flex items-center ${compacta ? 'gap-2.5' : 'gap-3'}`}>
        <span
          className={`flex items-center justify-center rounded-pilula bg-destaque font-titulo text-marca ${compacta ? 'size-9 text-base' : 'size-11 text-lg'}`}
        >
          A
        </span>
        <span className="flex flex-col">
          <strong className={compacta ? 'text-[0.9375rem]' : 'text-base'}>Ana</strong>
          <span className={`text-texto-suave ${compacta ? 'text-[0.8125rem]' : 'text-sm'}`}>Dados e IA</span>
        </span>
        {!compacta && (
          <span className="ml-auto rounded-pilula bg-superficie-suave px-3 py-1 text-[0.8125rem] font-extrabold text-marca">
            Carreira
          </span>
        )}
      </div>
      <span className={compacta ? 'text-[0.9375rem] leading-[1.45]' : 'text-[1.0625rem] leading-normal'}>
        {compacta
          ? 'Consegui um reajuste levando a faixa da RAIS e minhas entregas em números.'
          : 'Consegui um reajuste levando a faixa da RAIS e minhas entregas em números para a conversa.'}
      </span>
      {!compacta && <span className="text-sm font-bold text-acao-texto">12 curtidas · 2 comentários</span>}
    </div>
  );
}

const GARANTIAS = [
  'Você confere o currículo antes de guardar',
  'Dados sensíveis só com seu consentimento',
  'Apague sua conta e tudo vai junto',
];

function Dados({ compacta }: { compacta: boolean }) {
  const item = compacta
    ? 'gap-3 rounded-[0.875rem] px-3 py-2 text-[0.9375rem] leading-[1.35]'
    : 'gap-4 rounded-[1.25rem] px-5 py-4.5 text-[1.0625rem] leading-[1.4] shadow-painel';
  return (
    <ul className={`flex w-full flex-col ${compacta ? 'gap-1.5' : 'max-w-115 gap-3'}`}>
      {GARANTIAS.map((garantia) => (
        <li key={garantia} className={`flex items-center bg-fundo text-texto ${item}`}>
          <span
            className={`flex shrink-0 items-center justify-center rounded-pilula bg-acao text-texto-sobre-acao ${compacta ? 'size-7.5' : 'size-10'}`}
          >
            <svg
              viewBox="0 0 24 24"
              width={compacta ? 16 : 20}
              height={compacta ? 16 : 20}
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
      {chave === 'dados' && <Dados compacta={compacta} />}
    </Moldura>
  );
}
