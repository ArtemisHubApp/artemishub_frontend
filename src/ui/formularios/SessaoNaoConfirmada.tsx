import { useEffect, useRef } from 'react';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { useEnvioUnico } from '../../aplicacao/useEnvioUnico';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { mensagemDeFalha } from './mensagens';

const AINDA_NAO_ENTROU = 'Você ainda não entrou. Pode tentar de novo.';

/**
 * Em Entrar e Criar conta, quando o login não pôde ser conferido: o cookie pode estar valendo, então
 * a tela não afirma nada e oferece verificar. Fica na própria tela, para o que ela digitou não sumir.
 */
export function SessaoNaoConfirmada() {
  const { semConfirmacao, conferida, enviando, verificar } = useSessao();
  const { enviando: verificando, enviar } = useEnvioUnico();
  const aviso = useRef<HTMLParagraphElement>(null);

  useEffect(() => aviso.current?.focus(), [semConfirmacao]);

  if (!semConfirmacao) return <AvisoAnunciado texto={conferida ? AINDA_NAO_ENTROU : undefined} />;

  function aoVerificar() {
    // O botão fica bloqueado e pode sumir; o `main` segura o foco.
    document.querySelector('main')?.focus();
    void enviar(verificar);
  }

  return (
    <FalhaDeConexao
      ref={aviso}
      mensagem={`${mensagemDeFalha(semConfirmacao.erro)} Não deu para confirmar se você entrou.`}
      rotulo="Verificar de novo"
      carregando={verificando}
      // Com um envio em andamento, a resposta dele é que decide.
      desabilitado={enviando}
      aoTentar={aoVerificar}
    />
  );
}
