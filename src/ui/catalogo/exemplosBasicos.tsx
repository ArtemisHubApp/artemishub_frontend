import { AreaDeTexto } from '../componentes/AreaDeTexto';
import { Aviso } from '../componentes/Aviso';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { AvisoDeNovaVersao } from '../componentes/AvisoDeNovaVersao';
import { Botao, BotaoLink } from '../componentes/Botao';
import { BotaoDeIcone } from '../componentes/BotaoDeIcone';
import { BotaoDoTema } from '../componentes/BotaoDoTema';
import { AREAS } from '../../dominio/perfil';
import { BarraDaFlecha } from '../componentes/BarraDaFlecha';
import { CaixaDeAceite } from '../componentes/CaixaDeAceite';
import { CampoDePergunta } from '../componentes/CampoDePergunta';
import { CampoDeSenha } from '../componentes/CampoDeSenha';
import { Campo } from '../componentes/Campo';
import { Carrossel } from '../componentes/Carrossel';
import { CarrosselDeslizante } from '../componentes/CarrosselDeslizante';
import { Cartao } from '../componentes/Cartao';
import { Dado } from '../componentes/Dado';
import { EstruturaComBarra } from '../componentes/EstruturaComBarra';
import { EstruturaComPainel } from '../componentes/EstruturaComPainel';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { Icone, NOMES_DOS_ICONES } from '../componentes/Icone';
import { LinkDeIcone } from '../componentes/LinkDeIcone';
import { LinkDeTexto } from '../componentes/LinkDeTexto';
import { LinkExterno } from '../componentes/LinkExterno';
import { ListaDeConversas } from '../componentes/ListaDeConversas';
import { Marca } from '../componentes/Marca';
import { Mensagem } from '../componentes/Mensagem';
import { Opcoes } from '../componentes/Opcoes';
import { ExemploDePainel } from './ExemploDePainel';
import { DESTAQUES } from '../entrada/destaques';
import { MiniTela } from '../entrada/MiniTelas';
import { Saudacao } from '../componentes/Saudacao';
import { Seletor } from '../componentes/Seletor';
import { TextoFormatado } from '../componentes/TextoFormatado';
import { Toast } from '../componentes/Toast';
import { TituloDeSecao } from '../componentes/TituloDeSecao';
import type { ExemploDoCatalogo } from './tipos';

export const EXEMPLOS_BASICOS: ExemploDoCatalogo[] = [
  {
    nome: 'Botao',
    descricao: 'Variantes primario, contorno e suave; estados desabilitado e carregando. BotaoLink navega com a mesma aparência. Use Tab para ver o foco.',
    exemplo: (
      <div className="flex flex-wrap gap-3">
        <Botao>Primário</Botao>
        <Botao variante="contorno">Contorno</Botao>
        <Botao variante="suave">Suave</Botao>
        <Botao disabled>Desabilitado</Botao>
        <Botao carregando>Carregando</Botao>
        <BotaoLink para="/oraculo">BotaoLink</BotaoLink>
      </div>
    ),
  },
  {
    nome: 'BotaoDeIcone',
    descricao: 'Botão de ícone, de 44 px, com nome acessível. Só a variante enviar envia formulário; a variante barra (48 px, sem fundo, hover em fundo-alternativo) é a seta de voltar do topo de Entrar no celular.',
    exemplo: (
      <div className="flex gap-3">
        <BotaoDeIcone rotulo="Editar nome" icone="lapis" />
        <BotaoDeIcone rotulo="Enviar" icone="aviao" variante="enviar" />
        <BotaoDeIcone rotulo="Voltar" icone="voltar" variante="barra" />
      </div>
    ),
  },
  {
    nome: 'BotaoDoTema',
    descricao:
      'Atalho do tema no topo, de 44 px, só com ícone e borda fina: a lua ativa o modo escuro e o sol, o claro. Fica no topo das telas logadas, de Entrar e de Criar conta; a escolha completa (Automático) fica em Minha conta.',
    exemplo: <BotaoDoTema />,
  },
  {
    nome: 'Dado',
    descricao: 'Rótulo e valor em leitura, com uma ação opcional ao lado.',
    exemplo: (
      <div className="flex max-w-sm flex-col gap-4">
        <Dado rotulo="Nome" valor="Luzia" acao={<BotaoDeIcone rotulo="Editar nome (exemplo)" icone="lapis" />} />
        <Dado rotulo="E-mail" valor="voce@example.com" />
      </div>
    ),
  },
  {
    nome: 'Campo',
    descricao: 'Rótulo sempre visível, dica opcional, erro ligado ao campo e estado desabilitado.',
    exemplo: (
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo rotulo="E-mail" type="email" placeholder="voce@example.com" />
        <Campo rotulo="E-mail" type="email" dica="O mesmo do cadastro." />
        <Campo rotulo="E-mail" type="email" erro="Informe um e-mail válido." />
        <Campo rotulo="Desabilitado" disabled />
      </div>
    ),
  },
  {
    nome: 'Seletor',
    descricao: 'Lista de escolha com rótulo visível, do tamanho do Campo, com seta própria, dica, erro e opção vazia opcional.',
    exemplo: (
      <div className="grid gap-5 sm:grid-cols-2">
        <Seletor rotulo="Estado" vazio="Escolha o estado" dica="Só o estado." opcoes={[{ codigo: 'SP', rotulo: 'São Paulo' }, { codigo: 'RJ', rotulo: 'Rio de Janeiro' }]} defaultValue="" />
        <Seletor rotulo="Estado" erro="Escolha um estado." vazio="Escolha o estado" opcoes={[{ codigo: 'SP', rotulo: 'São Paulo' }]} defaultValue="" />
      </div>
    ),
  },
  {
    nome: 'AreaDeTexto',
    descricao: 'Texto de várias linhas, irmã do Campo: rótulo visível, dica, erro e um contador de caracteres opcional.',
    exemplo: (
      <div className="grid gap-5 sm:grid-cols-2">
        <AreaDeTexto rotulo="O que você quer compartilhar?" contador="0 de 1000 caracteres" maxLength={1000} />
        <AreaDeTexto rotulo="Texto" erro="Escreva o texto." rows={3} />
      </div>
    ),
  },
  {
    nome: 'CaixaDeAceite',
    descricao:
      'Aceite de um documento numa linha: a caixa de 24 px fora do texto e o link fora do rótulo, no mesmo bloco de texto. Começa desmarcada. Com erro, a mensagem embaixo é anunciada e descreve a caixa.',
    exemplo: (
      <div className="flex flex-col gap-4">
        <CaixaDeAceite texto="Li e concordo com o" documento="Aviso de Privacidade" para="/privacidade" marcada={false} aoMudar={() => {}} />
        <CaixaDeAceite
          texto="Li e concordo com o"
          documento="Aviso de Privacidade (com erro)"
          para="/privacidade"
          marcada={false}
          aoMudar={() => {}}
          erro="Marque o aceite para criar sua conta."
        />
      </div>
    ),
  },
  {
    nome: 'LinkDeIcone',
    descricao: 'Link só com ícone, de 48 px, com o visual da variante barra do BotaoDeIcone: a seta "Voltar" de Criar conta no celular, que leva a Entrar.',
    exemplo: <LinkDeIcone rotulo="Voltar (exemplo)" icone="voltar" para="/catalogo" />,
  },
  {
    nome: 'LinkDeTexto',
    descricao: 'Link em textos e formulários, com alvo de 44 px. Variantes destaque e discreto.',
    exemplo: (
      <div className="flex flex-wrap gap-5">
        <LinkDeTexto para="/catalogo">Destaque</LinkDeTexto>
        <LinkDeTexto para="/catalogo" variante="discreto">
          Discreto
        </LinkDeTexto>
      </div>
    ),
  },
  {
    nome: 'EstruturaComBarra',
    descricao:
      'Moldura dos formulários públicos no celular: a barra com a seta à esquerda (primeiro item do Tab) e a marca pequena no centro, o formulário direto no fundo e o rodapé opcional no pé. Entrar e Criar conta usam abaixo de 64rem.',
    exemplo: (
      <div className="flex min-h-80 max-w-sm overflow-hidden rounded-cartao border border-borda">
        <EstruturaComBarra
          voltar={<BotaoDeIcone rotulo="Voltar (exemplo)" icone="voltar" variante="barra" />}
          rodape={<p className="text-sm text-texto-suave">Rodapé</p>}
        >
          <p>Formulário</p>
        </EstruturaComBarra>
      </div>
    ),
  },
  {
    nome: 'EstruturaComPainel',
    descricao:
      'Moldura de duas colunas das telas públicas com painel: à esquerda a marca no topo, o conteúdo centrado e o rodapé no pé; à direita o aside de fundo marca e cantos de 32 px. Entrar e Criar conta usam no computador; abaixo de 64rem, elas usam a EstruturaComBarra.',
    exemplo: (
      <div className="flex min-h-80 overflow-hidden rounded-cartao border border-borda">
        <EstruturaComPainel
          painel={<p className="font-titulo text-3xl">Painel</p>}
          rodape={<p className="text-sm text-texto-suave">Rodapé</p>}
        >
          <p>Conteúdo principal</p>
        </EstruturaComPainel>
      </div>
    ),
  },
  {
    nome: 'FalhaDeConexao',
    descricao: 'Algo não carregou: aviso de erro e botão para tentar de novo.',
    exemplo: <FalhaDeConexao mensagem="Não foi possível carregar." aoTentar={() => {}} />,
  },
  {
    nome: 'CampoDeSenha',
    descricao: 'Campo com o olho para mostrar e ocultar. Começa oculta e volta a ocultar no envio.',
    exemplo: (
      <form onSubmit={(evento) => evento.preventDefault()} className="grid gap-5 sm:grid-cols-2">
        <CampoDeSenha rotulo="Senha atual" autoComplete="off" />
        <CampoDeSenha rotulo="Senha nova" autoComplete="off" erro="A senha precisa ter de 8 a 128 caracteres." />
      </form>
    ),
  },
  {
    nome: 'Carrossel',
    descricao:
      'Um destaque por vez, sem troca automática: setas que dão a volta, pontos de 44 px e contador. A troca é anunciada numa região viva e o foco fica no botão clicado. Com `rotuloVisivel`, o rótulo vira o sobretítulo do topo e nomeia a região. Para fundo marca.',
    exemplo: (
      <div className="max-w-lg rounded-[2rem] bg-marca-escura p-8">
        <Carrossel
          rotulo="Exemplo de carrossel"
          rotuloVisivel
          itens={['Um', 'Dois', 'Três'].map((nome) => ({
            chave: nome,
            titulo: `Destaque ${nome}`,
            conteudo: <p className="font-titulo text-3xl">Destaque {nome}</p>,
          }))}
        />
      </div>
    ),
  },
  {
    nome: 'CarrosselDeslizante',
    descricao:
      'Versão do celular: destaques lado a lado com rolagem horizontal e encaixe. O trilho é focável (setas do teclado rolam), os pontos só indicam e o contador acompanha a rolagem.',
    exemplo: (
      <div className="max-w-sm">
        <CarrosselDeslizante
          rotulo="Exemplo de carrossel deslizante"
          itens={['Um', 'Dois', 'Três'].map((nome) => ({
            chave: nome,
            titulo: `Destaque ${nome}`,
            conteudo: <p className="font-titulo text-3xl text-titulo">Destaque {nome}</p>,
          }))}
        />
      </div>
    ),
  },
  {
    nome: 'Cartao',
    descricao: 'Bloco de conteúdo nas variantes superficie e suave.',
    exemplo: (
      <div className="grid gap-5 sm:grid-cols-2">
        <Cartao>Superfície</Cartao>
        <Cartao variante="suave">Suave</Cartao>
      </div>
    ),
  },
  {
    nome: 'Aviso',
    descricao: 'Erro (anunciado na hora) e informação (anunciada sem interromper). Só texto, sem caixa, para não parecer botão.',
    exemplo: (
      <div className="flex flex-col gap-3">
        <Aviso variante="erro">Não foi possível salvar. Tente de novo.</Aviso>
        <Aviso variante="informacao">A conversa com a Artemis está em construção.</Aviso>
      </div>
    ),
  },
  {
    nome: 'AvisoAnunciado',
    descricao: 'Informação que é anunciada mesmo quando a tela já abre com ela, sem mover o foco.',
    exemplo: <AvisoAnunciado texto="Conta criada. Entre para continuar." />,
  },
  {
    nome: 'Toast',
    descricao: 'Aviso passageiro de ação que deu certo, sobre a página: anunciado como status, some em 8 s ou no ✕.',
    // O transform prende o `fixed` do toast a esta caixa, em vez de a tela inteira.
    exemplo: (
      <div className="relative h-24 transform-gpu overflow-hidden rounded-campo bg-superficie-suave">
        <Toast mensagem="Publicação feita." aoFechar={() => {}} />
      </div>
    ),
  },
  {
    nome: 'AvisoDeNovaVersao',
    descricao: 'Versão nova do app instalado, no topo da página. Nada recarrega sem ela pedir.',
    exemplo: <AvisoDeNovaVersao aoAtualizar={() => {}} />,
  },
  {
    nome: 'Saudacao',
    descricao: 'Linha acima do título do Início, em peso médio (500).',
    exemplo: <Saudacao texto="Bom dia, Luzia" />,
  },
  {
    nome: 'TituloDeSecao',
    descricao: 'Título com sobretítulo e descrição opcionais; nivel 1 (padrão) é o h1 da tela; tamanho troca o tamanho e a entrelinha quando a tela pede a medida do protótipo. Aqui, nivel 3.',
    exemplo: <TituloDeSecao nivel={3} sobretitulo="Sobretítulo" titulo="Título" descricao="Descrição curta." />,
  },
  {
    nome: 'Icone',
    descricao: 'Ícones de traço, decorativos: o texto ao lado dá o nome.',
    exemplo: (
      <ul className="flex flex-wrap gap-5 text-marca">
        {NOMES_DOS_ICONES.map((nome) => (
          <li key={nome} className="flex flex-col items-center gap-1 text-sm">
            <Icone nome={nome} tamanho={24} />
            {nome}
          </li>
        ))}
      </ul>
    ),
  },
  {
    nome: 'Marca',
    descricao: 'Logo do site nos tamanhos grande (menu lateral), media (boas-vindas de Entrar no celular) e pequena (barra do celular).',
    exemplo: (
      <div className="flex flex-col gap-4">
        <Marca />
        <Marca tamanho="media" />
        <Marca tamanho="pequena" />
      </div>
    ),
  },
  {
    nome: 'Mensagem',
    descricao: 'Uma fala da conversa: a da Artemis com o Markdown formatado, a da usuária como foi digitada.',
    exemplo: (
      <div className="flex flex-col gap-4">
        <Mensagem autora="usuaria" texto="Exemplo de pergunta." />
        <Mensagem autora="artemis" texto={'Exemplo de resposta.\nFonte: https://example.com/fonte'} />
      </div>
    ),
  },
  {
    nome: 'TextoFormatado',
    descricao: 'O Markdown das respostas: negrito, itálico, listas, títulos e links https. O resto fica como texto.',
    exemplo: (
      <TextoFormatado
        texto={'## Título\nCom **negrito**, *itálico* e [um link](https://example.com).\n\n- um item\n- [FONTE 1]\n\n1. primeiro\n2. segundo'}
      />
    ),
  },
  {
    nome: 'LinkExterno',
    descricao: 'Link para fora do app, nas mensagens: abre em outra aba.',
    exemplo: <LinkExterno endereco="https://example.com">https://example.com</LinkExterno>,
  },
  {
    nome: 'CampoDePergunta',
    descricao: 'Pergunta à Artemis: Enter envia, contador de 1.000 caracteres, esperando e bloqueado.',
    exemplo: (
      <div className="grid gap-6 sm:grid-cols-2">
        <CampoDePergunta valor="" aoMudar={() => {}} aoEnviar={() => {}} anexo={{ aoAnexar: () => {} }} />
        <CampoDePergunta valor="" aoMudar={() => {}} aoEnviar={() => {}} esperando />
      </div>
    ),
  },
  {
    nome: 'ListaDeConversas',
    descricao: 'Nova conversa, as conversas (a aberta em destaque) e a página seguinte.',
    exemplo: (
      <div className="max-w-xs">
        <ListaDeConversas
          conversas={[
            { id: 'a', titulo: 'Exemplo de conversa aberta' },
            { id: 'b', titulo: null },
          ]}
          atual="a"
          caminho={() => '/catalogo'}
          temMais
          aoCarregarMais={() => {}}
        />
      </div>
    ),
  },
  {
    nome: 'PainelLateral',
    descricao: 'Painel modal à direita: fecha no botão, com Esc ou no fundo, e devolve o foco.',
    exemplo: <ExemploDePainel />,
  },
  {
    nome: 'MiniTelas',
    descricao:
      'As quatro mini telas decorativas dos destaques de Entrar (src/ui/entrada): HTML e tokens, escondidas do leitor de tela, cada uma com a etiqueta "Exemplo" porque os valores não são reais. Em cima a versão do computador, embaixo a do celular.',
    exemplo: (
      <div className="flex flex-col gap-8">
        {[false, true].map((compacta) => (
          <div key={String(compacta)} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DESTAQUES.map(({ chave }) => (
              <MiniTela key={chave} chave={chave} compacta={compacta} />
            ))}
          </div>
        ))}
      </div>
    ),
  },
  {
    nome: 'Opcoes',
    descricao: 'Rádios ou caixas nativos num fieldset, com o círculo desenhado; com máximo, as outras desabilitam.',
    exemplo: (
      <Opcoes
        legenda="Em que parte de STEM você está?"
        dica="Até três."
        opcoes={AREAS.slice(0, 4)}
        selecionadas={['dados_ia']}
        multipla
        maximo={3}
        nome="catalogo-areas"
        aoMudar={() => {}}
      />
    ),
  },
  {
    nome: 'BarraDaFlecha',
    descricao: 'Progresso do onboarding: texto lido e flecha decorativa que acerta o alvo no fim.',
    exemplo: <BarraDaFlecha atual={3} total={6} acertou={false} />,
  },
];
