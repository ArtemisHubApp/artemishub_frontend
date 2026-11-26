import { ABAS } from '../abas';
import { MenuLateral } from '../componentes/MenuLateral';
import { NavegacaoInferior } from '../componentes/NavegacaoInferior';
import type { ExemploDoCatalogo } from './tipos';

/** `translate-z-0` prende a navegação fixa dentro da caixa de exemplo. */
export const EXEMPLOS_DE_NAVEGACAO: ExemploDoCatalogo[] = [
  {
    nome: 'MenuLateral',
    descricao: 'Menu do computador (1024 px ou mais), com os nomes completos e as abas em breve.',
    exemplo: (
      <div className="h-120 overflow-hidden">
        <MenuLateral abas={ABAS} />
      </div>
    ),
  },
  {
    nome: 'NavegacaoInferior',
    descricao: 'Navegação do celular e do tablet (até 1023 px), flutuante acima da área segura.',
    exemplo: (
      <div className="relative h-28 max-w-sm translate-z-0 bg-fundo">
        <NavegacaoInferior abas={ABAS} />
      </div>
    ),
  },
  {
    nome: 'Estrutura',
    descricao: 'Moldura das telas: o próprio app em 375 px (navegação inferior) e em 1024 px (menu lateral).',
    exemplo: (
      <div className="flex flex-wrap gap-5">
        <iframe src="/rede" title="Estrutura com 375 px" width={375} height={640} className="rounded-campo border border-borda" />
        <iframe src="/rede" title="Estrutura com 1024 px" width={1024} height={640} className="max-w-full rounded-campo border border-borda" />
      </div>
    ),
  },
];
