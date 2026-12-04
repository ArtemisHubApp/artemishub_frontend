import { ErroApi, ImagemRecusada } from '../aplicacao/erros';
import type { PortaRede } from '../aplicacao/rede/PortaRede';
import type { Comentario, Filtro, Publicacao } from '../dominio/rede';
import { criarApi } from './api/cliente';
import { PREFIXO_DA_API } from './api/prefixo';
import type { components } from './api/tipos.gen';

type Esquemas = components['schemas'];

function publicacaoDoBackend(saida: Esquemas['PublicacaoSaida']): Publicacao {
  return {
    id: saida.id,
    autora: { apelido: saida.autora.apelido, area: saida.autora.area ?? null },
    tema: saida.tema,
    texto: saida.texto,
    // A URL vem do contrato (/v1/...); o app fala com a API pelo prefixo.
    imagem: saida.imagem
      ? {
          url: `${PREFIXO_DA_API}${saida.imagem.url}`,
          descricao: saida.imagem.descricao ?? null,
        }
      : null,
    criadaEm: new Date(saida.criada_em),
    curtidas: saida.curtidas,
    curtida: saida.curtida,
    salva: saida.salva,
    comentarios: saida.comentarios,
    minha: saida.minha,
  };
}

function comentarioDoBackend(saida: Esquemas['ComentarioSaida']): Comentario {
  return {
    id: saida.id,
    autora: { apelido: saida.autora.apelido, area: saida.autora.area ?? null },
    texto: saida.texto,
    criadoEm: new Date(saida.criado_em),
    meu: saida.meu,
  };
}

function consulta(filtro: Filtro, cursor?: string): string {
  const parametros = new URLSearchParams();
  if (filtro.tipo === 'tema') parametros.set('tema', filtro.tema);
  if (filtro.tipo === 'salvas') parametros.set('salvas', 'true');
  if (filtro.busca) parametros.set('busca', filtro.busca);
  if (cursor) parametros.set('cursor', cursor);
  return parametros.toString();
}

function motivoDaImagem(erro: unknown): ImagemRecusada | null {
  if (!(erro instanceof ErroApi) || erro.status !== 422) return null;
  if (erro.tipos.includes('imagem_tamanho')) return new ImagemRecusada('tamanho');
  if (erro.campos.includes('imagem')) return new ImagemRecusada('formato');
  return null;
}

/** PortaRede sobre a API HTTP; use o mesmo `api` da sessão, para o 401 encerrá-la. */
export function criarRedeHttp(api = criarApi()): PortaRede {
  return {
    async listar(filtro, cursor) {
      const saida = await api.publicacoes(consulta(filtro, cursor));
      return {
        publicacoes: saida.publicacoes.map(publicacaoDoBackend),
        proximo: saida.proximo ?? null,
      };
    },
    async publicar({ texto, tema, imagem, descricao }) {
      const corpo = new FormData();
      corpo.set('texto', texto);
      corpo.set('tema', tema);
      if (imagem) {
        corpo.set('imagem', imagem);
        if (descricao.trim()) corpo.set('descricao_da_imagem', descricao.trim());
      }
      try {
        return publicacaoDoBackend(await api.publicar(corpo));
      } catch (erro) {
        throw motivoDaImagem(erro) ?? erro;
      }
    },
    async excluir(id) {
      await api.excluirPublicacao(id);
    },
    async curtir(id, ligar) {
      return api.curtida(id, ligar);
    },
    async salvar(id, ligar) {
      return (await api.salva(id, ligar)).salva;
    },
    async comentarios(id) {
      return (await api.comentarios(id)).comentarios.map(comentarioDoBackend);
    },
    async comentar(id, texto) {
      return comentarioDoBackend(await api.comentar(id, { texto }));
    },
    async excluirComentario(id) {
      await api.excluirComentario(id);
    },
  };
}
