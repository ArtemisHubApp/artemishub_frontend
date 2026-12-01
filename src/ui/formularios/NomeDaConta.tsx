import { useEffect, useRef, useState } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import type { Usuaria } from '../../dominio/usuaria';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { BotaoDeIcone } from '../componentes/BotaoDeIcone';
import { Dado } from '../componentes/Dado';
import { EdicaoDoNome } from './EdicaoDoNome';

/** O nome em Minha conta: em leitura, com o lápis, ou em edição. */
export function NomeDaConta({ usuaria }: { usuaria: Usuaria }) {
  const { salvandoNome } = useSessao();
  const [editando, setEditando] = useState(false);
  const [noticia, setNoticia] = useState<string>();
  const lapis = useRef<HTMLButtonElement>(null);
  /** Só quem acabou de sair da edição leva o foco de volta ao lápis; abrir a tela não. */
  const fechou = useRef(false);

  useEffect(() => {
    if (editando || !fechou.current) return;
    fechou.current = false;
    lapis.current?.focus();
  }, [editando]);

  function fechar(salvo?: boolean) {
    fechou.current = true;
    setEditando(false);
    if (salvo) setNoticia('Nome salvo.');
  }

  function abrir() {
    setNoticia(undefined);
    setEditando(true);
  }

  return (
    <div className="flex w-full flex-col items-start gap-2">
      {editando ? (
        <EdicaoDoNome usuaria={usuaria} salvando={salvandoNome} aoFechar={fechar} />
      ) : (
        <Dado rotulo="Nome" valor={usuaria.nome} acao={<BotaoDeIcone ref={lapis} rotulo="Editar nome" icone="lapis" onClick={abrir} />} />
      )}
      <AvisoAnunciado texto={noticia} />
    </div>
  );
}
