import { useCallback, useEffect, useRef, useState } from 'react';
import { urlDoFiltro, type Filtro, type Publicacao } from '../../dominio/rede';
import { ErroApi } from '../erros';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { usePortaRede } from './RedeProvider';
import type { NovaPublicacao } from './PortaRede';

export type EstadoDoFeed =
  | { carga: 'carregando' }
  | { carga: 'falha' }
  | {
      carga: 'pronta';
      publicacoes: Publicacao[];
      proximo: string | null;
      carregandoMais: boolean;
      falhaAoCarregarMais: boolean;
    };

type Marca = 'curtida' | 'salva';

export const naoExisteMais = (erro: unknown) => erro instanceof ErroApi && erro.status === 404;

/**
 * O feed de um filtro. Trocar de filtro descarta o que chega do filtro anterior. Curtir e salvar mudam
 * na hora e voltam ao último valor confirmado se a chamada falhar; só a resposta do último clique vale.
 */
export function useFeed(filtro: Filtro) {
  const porta = usePortaRede();
  const chave = urlDoFiltro(filtro);
  const [estado, setEstado] = useState<EstadoDoFeed>({ carga: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [erroAoSalvar, setErroAoSalvar] = useState(false);
  const [novas, setNovas] = useState<Publicacao[]>([]);
  const versao = useRef(0);
  /** O que está na tela, para a atualização em segundo plano decidir o que é novo sem esperar um render. */
  const naTela = useRef(estado);
  useEffect(() => {
    naTela.current = estado;
  });
  /** Último pedido de cada marca por publicação, e o último valor que o backend confirmou. */
  const ultimos = useRef(new Map<string, number>());
  const confirmados = useRef(new Map<string, Pick<Publicacao, 'curtidas' | 'curtida' | 'salva'>>());
  /** Quantos curtir e salvar de cada publicação ainda esperam resposta. */
  const emAberto = useRef(new Map<string, number>());

  const mudar = useCallback((id: string, mudanca: (p: Publicacao) => Publicacao) => {
    setEstado((atual) =>
      atual.carga === 'pronta'
        ? {
            ...atual,
            publicacoes: atual.publicacoes.map((p) => (p.id === id ? mudanca(p) : p)),
          }
        : atual,
    );
  }, []);

  const tirar = useCallback((id: string) => {
    setEstado((atual) =>
      atual.carga === 'pronta'
        ? {
            ...atual,
            publicacoes: atual.publicacoes.filter((p) => p.id !== id),
          }
        : atual,
    );
  }, []);

  useEffect(() => {
    const minha = ++versao.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- novo pedido: o que estava na tela sai
    setEstado({ carga: 'carregando' });
    setNovas([]); // o aviso de novas era do filtro anterior
    porta.listar(filtro).then(
      ({ publicacoes, proximo }) => {
        if (minha !== versao.current) return;
        publicacoes.forEach((p) =>
          confirmados.current.set(p.id, {
            curtidas: p.curtidas,
            curtida: p.curtida,
            salva: p.salva,
          }),
        );
        setEstado({
          carga: 'pronta',
          publicacoes,
          proximo,
          carregandoMais: false,
          falhaAoCarregarMais: false,
        });
      },
      (erro: unknown) => {
        if (minha === versao.current && !deOutraSessao(erro)) setEstado({ carga: 'falha' });
      },
    );
    // `chave` resume o filtro: o objeto muda a cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [porta, chave, tentativa]);

  const carregarMais = useCallback(() => {
    if (estado.carga !== 'pronta' || !estado.proximo || estado.carregandoMais) return;
    const minha = versao.current;
    setEstado({ ...estado, carregandoMais: true, falhaAoCarregarMais: false });
    porta.listar(filtro, estado.proximo).then(
      ({ publicacoes, proximo }) => {
        if (minha !== versao.current) return;
        publicacoes.forEach((p) =>
          confirmados.current.set(p.id, {
            curtidas: p.curtidas,
            curtida: p.curtida,
            salva: p.salva,
          }),
        );
        setEstado((atual) => {
          if (atual.carga !== 'pronta') return atual;
          const jaTem = new Set(atual.publicacoes.map((p) => p.id));
          const novas = publicacoes.filter((p) => !jaTem.has(p.id));
          return {
            ...atual,
            publicacoes: [...atual.publicacoes, ...novas],
            proximo,
            carregandoMais: false,
          };
        });
      },
      (erro: unknown) => {
        if (minha !== versao.current || deOutraSessao(erro)) return;
        setEstado((atual) =>
          atual.carga === 'pronta' ? { ...atual, carregandoMais: false, falhaAoCarregarMais: true } : atual,
        );
      },
    );
  }, [estado, filtro, porta]);

  const marcar = useCallback(
    (publicacao: Publicacao, marca: Marca) => {
      const chaveDoPedido = `${marca}:${publicacao.id}`;
      const numero = (ultimos.current.get(chaveDoPedido) ?? 0) + 1;
      ultimos.current.set(chaveDoPedido, numero);
      const ligar = !publicacao[marca];
      setErroAoSalvar(false);
      mudar(publicacao.id, (p) =>
        marca === 'curtida'
          ? {
              ...p,
              curtida: ligar,
              curtidas: Math.max(0, p.curtidas + (ligar ? 1 : -1)),
            }
          : { ...p, salva: ligar },
      );
      const pedido =
        marca === 'curtida'
          ? porta.curtir(publicacao.id, ligar)
          : porta.salvar(publicacao.id, ligar).then((salva) => ({ salva }));
      emAberto.current.set(publicacao.id, (emAberto.current.get(publicacao.id) ?? 0) + 1);
      pedido
        .finally(() => {
          const restam = (emAberto.current.get(publicacao.id) ?? 1) - 1;
          if (restam > 0) emAberto.current.set(publicacao.id, restam);
          else emAberto.current.delete(publicacao.id);
        })
        .catch(() => {});
      pedido.then(
        (resposta) => {
          const anterior = confirmados.current.get(publicacao.id) ?? publicacao;
          confirmados.current.set(publicacao.id, { ...anterior, ...resposta });
          if (ultimos.current.get(chaveDoPedido) === numero) mudar(publicacao.id, (p) => ({ ...p, ...resposta }));
        },
        (erro: unknown) => {
          if (deOutraSessao(erro) || ultimos.current.get(chaveDoPedido) !== numero) return;
          if (naoExisteMais(erro)) {
            tirar(publicacao.id);
            return;
          }
          const confirmado = confirmados.current.get(publicacao.id);
          if (confirmado) mudar(publicacao.id, (p) => ({ ...p, ...confirmado }));
          setErroAoSalvar(true);
        },
      );
    },
    [mudar, porta, tirar],
  );

  const curtir = useCallback((p: Publicacao) => marcar(p, 'curtida'), [marcar]);
  const salvar = useCallback((p: Publicacao) => marcar(p, 'salva'), [marcar]);

  /** Espera a resposta; a nova entra no topo se o filtro atual a mostra. */
  const publicar = useCallback(
    async (nova: NovaPublicacao) => {
      const criada = await porta.publicar(nova);
      confirmados.current.set(criada.id, {
        curtidas: criada.curtidas,
        curtida: criada.curtida,
        salva: criada.salva,
      });
      // Com busca, a nova pode não bater com o termo: só entra quando a lista não tem busca.
      if (filtro.busca) return;
      if (filtro.tipo === 'todos' || (filtro.tipo === 'tema' && filtro.tema === criada.tema)) {
        setEstado((atual) =>
          atual.carga === 'pronta'
            ? {
                ...atual,
                publicacoes: [criada, ...atual.publicacoes.filter((p) => p.id !== criada.id)],
              }
            : atual,
        );
      }
      return criada;
    },
    [filtro, porta],
  );

  /** Espera a resposta; 404 também tira do feed (já não existia). */
  const excluir = useCallback(
    async (id: string) => {
      try {
        await porta.excluir(id);
      } catch (erro) {
        if (!naoExisteMais(erro)) throw erro;
      }
      tirar(id);
    },
    [porta, tirar],
  );

  const mudarComentarios = useCallback(
    (id: string, total: number) => mudar(id, (p) => ({ ...p, comentarios: total })),
    [mudar],
  );

  const tentarDeNovo = useCallback(() => setTentativa((n) => n + 1), []);

  /**
   * Relê a primeira página em silêncio. Quem já está na tela só troca os totais (menos a que ela está curtindo ou
   * salvando); as que chegaram ficam à parte, para não empurrar a leitura. Falha, outro filtro ou feed que não
   * está pronto: descarta.
   */
  const atualizar = useCallback(async () => {
    if (naTela.current.carga !== 'pronta') return;
    const minha = versao.current;
    let recebidas: Publicacao[];
    try {
      recebidas = (await porta.listar(filtro)).publicacoes;
    } catch {
      return;
    }
    const atual = naTela.current;
    if (minha !== versao.current || atual.carga !== 'pronta') return;
    const naTelaIds = new Set(atual.publicacoes.map((p) => p.id));
    const porId = new Map(recebidas.map((p) => [p.id, p]));
    setNovas(recebidas.filter((p) => !naTelaIds.has(p.id)));
    setEstado((agora) => {
      if (agora.carga !== 'pronta') return agora;
      return {
        ...agora,
        publicacoes: agora.publicacoes.map((p) => {
          const nova = porId.get(p.id);
          if (!nova) return p;
          confirmados.current.set(p.id, { curtidas: nova.curtidas, curtida: nova.curtida, salva: nova.salva });
          if (emAberto.current.has(p.id)) return { ...p, comentarios: nova.comentarios };
          return { ...p, curtidas: nova.curtidas, curtida: nova.curtida, salva: nova.salva, comentarios: nova.comentarios };
        }),
      };
    });
  }, [filtro, porta]);

  /** Põe no topo o que chegou desde a última vez que a lista foi lida. */
  const mostrarNovas = useCallback(() => {
    const chegadas = novas;
    setNovas([]);
    chegadas.forEach((p) =>
      confirmados.current.set(p.id, { curtidas: p.curtidas, curtida: p.curtida, salva: p.salva }),
    );
    setEstado((atual) => {
      if (atual.carga !== 'pronta') return atual;
      const jaTem = new Set(atual.publicacoes.map((p) => p.id));
      return { ...atual, publicacoes: [...chegadas.filter((p) => !jaTem.has(p.id)), ...atual.publicacoes] };
    });
  }, [novas]);

  return {
    estado,
    quantasNovas: novas.length,
    atualizar,
    mostrarNovas,
    erroAoSalvar,
    carregarMais,
    curtir,
    salvar,
    publicar,
    excluir,
    tirar,
    mudarComentarios,
    tentarDeNovo,
  };
}
