import { useEffect, useRef, useState } from 'react';
import { deOutraSessao } from '../../aplicacao/oraculo/naContaDaTela';
import { useDadosDeImpacto } from '../../aplicacao/perfil/useDadosDeImpacto';
import { dataPorExtenso } from '../../dominio/curriculo';
import { CORES_OU_RACAS, FAIXAS_DE_IDADE, GENEROS, type Opcao } from '../../dominio/perfil';
import { Aviso } from '../componentes/Aviso';
import { Botao } from '../componentes/Botao';
import { Cartao } from '../componentes/Cartao';
import { Dado } from '../componentes/Dado';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { mensagemDeFalha } from '../formularios/mensagens';
import { LinkDeAlterar } from './SeuPerfil';

function rotulo<T>(opcoes: readonly Opcao<T>[], codigo: T | null): string {
  return opcoes.find((opcao) => opcao.codigo === codigo)?.rotulo ?? 'Não respondida';
}

/** Em Minha conta: se ela compartilhou os dados de impacto, o que marcou e como retirar. */
export function SeusDadosDeImpacto() {
  const { estado, recarregar, apagar } = useDadosDeImpacto();
  const [confirmando, setConfirmando] = useState(false);
  const [apagando, setApagando] = useState(false);
  const [erro, setErro] = useState<string>();
  const pergunta = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (confirmando) pergunta.current?.focus();
  }, [confirmando]);

  async function confirmar() {
    setApagando(true);
    try {
      await apagar();
      setErro(undefined);
    } catch (falha) {
      if (!deOutraSessao(falha)) setErro(`Não deu para apagar agora. ${mensagemDeFalha(falha)}`);
    } finally {
      setApagando(false);
      setConfirmando(false);
    }
  }

  return (
    <Cartao>
      <h2 className="text-lg font-bold">Dados de impacto</h2>
      {erro && <Aviso variante="erro">{erro}</Aviso>}
      {estado.carga === 'carregando' && <Aviso variante="informacao">Carregando…</Aviso>}
      {estado.carga === 'falha' && (
        <FalhaDeConexao mensagem="Não foi possível abrir esta parte agora." aoTentar={() => void recarregar()} />
      )}
      {estado.carga === 'pronta' && !estado.guardado.compartilhado && (
        <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-3">
          <p>Não compartilhados</p>
          <LinkDeAlterar numero={7} rotulo="dados de impacto" texto="Responder" />
        </div>
      )}
      {estado.carga === 'pronta' && estado.guardado.compartilhado && (
        <>
          <p>
            {`Compartilhados, sem seu nome, em ${estado.guardado.consentiuEm ? dataPorExtenso(estado.guardado.consentiuEm) : ''}.`}
          </p>
          <Dado rotulo="Faixa de idade" valor={rotulo(FAIXAS_DE_IDADE, estado.guardado.dados.faixaIdade)} />
          <Dado rotulo="Cor ou raça" valor={rotulo(CORES_OU_RACAS, estado.guardado.dados.corRaca)} />
          <Dado rotulo="Identidade de gênero" valor={rotulo(GENEROS, estado.guardado.dados.genero)} />
          {!confirmando && (
            <Botao variante="contorno" onClick={() => setConfirmando(true)}>
              Apagar e retirar autorização
            </Botao>
          )}
          {confirmando && (
            <div className="flex flex-col items-start gap-3">
              <p ref={pergunta} tabIndex={-1} className="font-bold text-marca">
                Apagar estas respostas e retirar a autorização? Elas deixam de entrar nas estatísticas.
              </p>
              <div className="flex flex-wrap gap-3">
                <Botao carregando={apagando} onClick={() => void confirmar()}>
                  Apagar
                </Botao>
                <Botao variante="contorno" disabled={apagando} onClick={() => setConfirmando(false)}>
                  Cancelar
                </Botao>
              </div>
            </div>
          )}
        </>
      )}
    </Cartao>
  );
}
