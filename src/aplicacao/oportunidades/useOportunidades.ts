import { useCallback, useEffect, useRef, useState } from 'react';
import type { Oportunidade } from '../../dominio/oportunidades';
import { deOutraSessao } from '../oraculo/naContaDaTela';
import { usePortaOportunidades } from './OportunidadesProvider';
import type { ConsultaDeOportunidades } from './PortaOportunidades';

export type EstadoDasOportunidades =
  | { carga: 'carregando' }
  | { carga: 'falha' }
  | {
      carga: 'pronta';
      oportunidades: Oportunidade[];
      proximo: string | null;
      total: number;
      carregandoMais: boolean;
      falhaAoCarregarMais: boolean;
    };

/**
 * A lista de uma consulta. Trocar de consulta descarta o que chega da anterior. Salvar muda na hora e volta
 * ao valor confirmado se a chamada falhar; só a resposta do último clique em cada item vale.
 */
export function useOportunidades(consulta: ConsultaDeOportunidades) {
  const porta = usePortaOportunidades();
  const chave = JSON.stringify(consulta);
  const [estado, setEstado] = useState<EstadoDasOportunidades>({ carga: 'carregando' });
  const [tentativa, setTentativa] = useState(0);
  const [erroAoSalvar, setErroAoSalvar] = useState(false);
  const versao = useRef(0);
  const ultimos = useRef(new Map<string, number>());
  const confirmadas = useRef(new Map<string, boolean>());

  const mudarSalva = useCallback((id: string, salva: boolean) => {
    setEstado((atual) =>
      atual.carga === 'pronta'
        ? { ...atual, oportunidades: atual.oportunidades.map((o) => (o.id === id ? { ...o, salva } : o)) }
        : atual,
    );
  }, []);

  const lembrar = (lista: Oportunidade[]) => lista.forEach((o) => confirmadas.current.set(o.id, o.salva));

  useEffect(() => {
    const minha = ++versao.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- nova consulta: o que estava na tela sai
    setEstado({ carga: 'carregando' });
    porta.listar(consulta).then(
      ({ oportunidades, proximo, total }) => {
        if (minha !== versao.current) return;
        lembrar(oportunidades);
        setEstado({
          carga: 'pronta',
          oportunidades,
          proximo,
          total,
          carregandoMais: false,
          falhaAoCarregarMais: false,
        });
      },
      (erro: unknown) => {
        if (minha === versao.current && !deOutraSessao(erro)) setEstado({ carga: 'falha' });
      },
    );
    // `chave` resume a consulta: o objeto muda a cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [porta, chave, tentativa]);

  const carregarMais = useCallback(() => {
    if (estado.carga !== 'pronta' || !estado.proximo || estado.carregandoMais) return;
    const minha = versao.current;
    setEstado({ ...estado, carregandoMais: true, falhaAoCarregarMais: false });
    porta.listar(consulta, estado.proximo).then(
      ({ oportunidades, proximo, total }) => {
        if (minha !== versao.current) return;
        lembrar(oportunidades);
        setEstado((atual) => {
          if (atual.carga !== 'pronta') return atual;
          const jaTem = new Set(atual.oportunidades.map((o) => o.id));
          const novas = oportunidades.filter((o) => !jaTem.has(o.id));
          return { ...atual, oportunidades: [...atual.oportunidades, ...novas], proximo, total, carregandoMais: false };
        });
      },
      (erro: unknown) => {
        if (minha !== versao.current || deOutraSessao(erro)) return;
        setEstado((atual) =>
          atual.carga === 'pronta' ? { ...atual, carregandoMais: false, falhaAoCarregarMais: true } : atual,
        );
      },
    );
  }, [estado, consulta, porta]);

  const salvar = useCallback(
    (oportunidade: Oportunidade) => {
      const { id } = oportunidade;
      const numero = (ultimos.current.get(id) ?? 0) + 1;
      ultimos.current.set(id, numero);
      const ligar = !oportunidade.salva;
      setErroAoSalvar(false);
      mudarSalva(id, ligar);
      porta.salvar(id, ligar).then(
        () => confirmadas.current.set(id, ligar),
        (erro: unknown) => {
          if (deOutraSessao(erro) || ultimos.current.get(id) !== numero) return;
          mudarSalva(id, confirmadas.current.get(id) ?? oportunidade.salva);
          setErroAoSalvar(true);
        },
      );
    },
    [mudarSalva, porta],
  );

  const tentarDeNovo = useCallback(() => setTentativa((n) => n + 1), []);
  return { estado, erroAoSalvar, salvar, carregarMais, tentarDeNovo };
}
