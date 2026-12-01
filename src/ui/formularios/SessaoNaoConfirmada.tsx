import { useEffect, useRef } from 'react';
import type { Duvida } from '../../aplicacao/sessao/estado';
import { useSessao } from '../../aplicacao/sessao/Sessao';
import { useEnvioUnico } from '../../aplicacao/useEnvioUnico';
import { AvisoAnunciado } from '../componentes/AvisoAnunciado';
import { FalhaDeConexao } from '../componentes/FalhaDeConexao';
import { mensagemDeFalha } from './mensagens';

const AINDA_NAO_ENTROU = 'Você ainda não entrou. Pode tentar de novo.';
const TENTATIVA_PENDENTE = 'Ainda não deu para confirmar se uma tentativa anterior abriu a sessão.';
const OUTRA_CONTA =
  'Não deu para confirmar sua entrada com este e-mail: há outra conta aberta neste navegador. Verificar de novo abre essa conta.';

/** Nunca diz de quem é a outra conta. */
function mensagemDaDuvida(duvida: Duvida): string {
  if (duvida.tipo === 'outraConta') return OUTRA_CONTA;
  if (duvida.tipo === 'pendente') return TENTATIVA_PENDENTE;
  return `${mensagemDeFalha(duvida.erro)} Não deu para confirmar se você entrou.`;
}

/**
 * Em Entrar e Criar conta, quando o cookie pode estar valendo sem a tela mostrar a sessão: não afirma
 * nada e oferece verificar. Fica na própria tela, para o que ela digitou não sumir.
 */
export function SessaoNaoConfirmada() {
  const { duvida, conferida, enviando, verificar } = useSessao();
  const { enviando: verificando, enviar } = useEnvioUnico();
  const aviso = useRef<HTMLParagraphElement>(null);

  // A tentativa pendente acompanha a recusa de um envio novo, e o foco é dela.
  useEffect(() => {
    if (duvida?.tipo !== 'pendente') aviso.current?.focus();
  }, [duvida]);

  if (!duvida) return <AvisoAnunciado texto={conferida ? AINDA_NAO_ENTROU : undefined} />;

  function aoVerificar() {
    // O botão fica bloqueado e pode sumir; o `main` segura o foco.
    document.querySelector('main')?.focus();
    void enviar(verificar);
  }

  return (
    <FalhaDeConexao
      ref={aviso}
      mensagem={mensagemDaDuvida(duvida)}
      rotulo="Verificar de novo"
      carregando={verificando}
      // Com um envio em andamento, a resposta dele é que decide.
      desabilitado={enviando}
      aoTentar={aoVerificar}
    />
  );
}
