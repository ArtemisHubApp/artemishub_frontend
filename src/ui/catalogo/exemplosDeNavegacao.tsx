import { ABAS } from '../navegacao/abas';
import { AtalhoDaConta } from '../componentes/AtalhoDaConta';
import { MenuLateral } from '../componentes/MenuLateral';
import { NavegacaoInferior } from '../componentes/NavegacaoInferior';
import type { ExemploDoCatalogo } from './tipos';
import { Moldura } from './TemaFixo';

export const EXEMPLOS_DE_NAVEGACAO: ExemploDoCatalogo[] = [
  {
    nome: 'MenuLateral',
    descricao: 'Menu do computador (1024 px ou mais), com os nomes completos e as abas em breve.',
    exemplo: (
      <div className="h-120 max-w-full overflow-auto">
        <MenuLateral abas={ABAS} rotulo="Exemplo de menu lateral" rodape={<AtalhoDaConta iniciais="LS" formato="lateral" />} />
      </div>
    ),
  },
  {
    nome: 'AtalhoDaConta',
    descricao: 'Avatar com as iniciais que leva a Minha conta: lateral (com o texto) e topo (barra do celular).',
    exemplo: (
      <div className="flex flex-wrap items-center gap-5">
        <div className="w-60">
          <AtalhoDaConta iniciais="LS" formato="lateral" />
        </div>
        <AtalhoDaConta iniciais="LS" formato="topo" />
      </div>
    ),
  },
  {
    nome: 'NavegacaoInferior',
    descricao: 'Navegação do celular e do tablet (até 1023 px), flutuante acima da área segura.',
    exemplo: (
      // translate-z-0 prende a navegação fixa dentro da caixa do exemplo.
      <div className="relative h-28 max-w-sm translate-z-0 bg-fundo">
        <NavegacaoInferior abas={ABAS} rotulo="Exemplo de navegação inferior" />
      </div>
    ),
  },
  {
    nome: 'Estrutura',
    descricao:
      'O próprio app numa moldura: até 375 px (navegação inferior) e em 1200 px reduzido a 20% ou 40% (menu lateral, só para ver).',
    exemplo: (
      <div className="flex flex-wrap gap-5">
        <Moldura caminho="/catalogo/estrutura" titulo="Estrutura no celular" className="h-160 w-full max-w-[375px] rounded-campo border border-borda" />
        <div className="h-40 w-60 overflow-hidden rounded-campo border border-borda sm:h-80 sm:w-120">
          <Moldura
            caminho="/catalogo/estrutura"
            titulo="Estrutura no computador, reduzida"
            inert
            className="h-[800px] w-[1200px] origin-top-left scale-20 sm:scale-40"
          />
        </div>
      </div>
    ),
  },
  {
    nome: 'EstruturaPublica',
    descricao: 'Moldura das telas sem menu (entrar, criar conta e aviso), com a marca no topo.',
    exemplo: (
      <Moldura caminho="/catalogo/estrutura-publica" titulo="Estrutura pública no celular" className="h-120 w-full max-w-[375px] rounded-campo border border-borda" />
    ),
  },
];
