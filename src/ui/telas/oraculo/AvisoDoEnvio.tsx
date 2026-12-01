import type { AvisoDoEnvio as Situacao } from '../../../aplicacao/oraculo/chat';
import { Aviso } from '../../componentes/Aviso';
import { FalhaDeConexao } from '../../componentes/FalhaDeConexao';
import { mensagemDeFalha } from '../../formularios/mensagens';

const TEXTOS = {
  ocupada: 'A Artemis ainda está respondendo sua pergunta anterior. Espere um pouco e envie de novo.',
  expirada:
    'A resposta demorou demais e foi descartada. Sua pergunta está no histórico; envie de novo se quiser tentar outra vez.',
  naoEnviada: 'Sua pergunta não foi enviada.',
  comCurriculo:
    'Sua pergunta não foi enviada: você tem um currículo guardado e ele iria junto. Envie de novo para mandar com ele, ou desligue antes.',
  semConfirmar: 'Não deu para confirmar se a pergunta foi enviada. Verifique antes de enviar de novo.',
} as const;

/** O que houve com o último envio, junto do campo. */
export function AvisoDoEnvio({ aviso, aoVerificar }: { aviso: Situacao; aoVerificar: () => void }) {
  if (aviso.tipo === 'semConfirmar') {
    return <FalhaDeConexao mensagem={TEXTOS.semConfirmar} rotulo="Verificar de novo" aoTentar={aoVerificar} />;
  }
  const motivo = aviso.tipo === 'naoEnviada' && aviso.erro !== undefined ? ` ${mensagemDeFalha(aviso.erro)}` : '';
  return <Aviso variante="erro">{`${TEXTOS[aviso.tipo]}${motivo}`}</Aviso>;
}
