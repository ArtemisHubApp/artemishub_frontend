import type { Comentario, Filtro, Publicacao, Tema } from '../../dominio/rede';

export interface PaginaDaRede {
  publicacoes: Publicacao[];
  proximo: string | null;
}

export interface NovaPublicacao {
  texto: string;
  tema: Tema;
  imagem: File | null;
  descricao: string;
}

/** Rede Artemis. 404 (ErroApi) quando a publicação não existe mais; ImagemRecusada no publicar. */
export interface PortaRede {
  listar(filtro: Filtro, cursor?: string): Promise<PaginaDaRede>;
  publicar(nova: NovaPublicacao): Promise<Publicacao>;
  excluir(id: string): Promise<void>;
  curtir(id: string, ligar: boolean): Promise<{ curtidas: number; curtida: boolean }>;
  salvar(id: string, ligar: boolean): Promise<boolean>;
  comentarios(id: string): Promise<Comentario[]>;
  comentar(id: string, texto: string): Promise<Comentario>;
  excluirComentario(id: string): Promise<void>;
}
