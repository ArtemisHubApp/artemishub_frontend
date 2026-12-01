import { act, screen, within } from '@testing-library/react';
import { montar } from './montar';
import { conta, responder, servidorFalso, USUARIA, type RespostaFalsa } from './servidorFalso';

export const OUTRA = { id: '22222222-2222-4222-8222-222222222222', nome: 'Marina', email: 'marina@example.com' };

const data = '2026-12-01T12:00:00Z';
export const CONVERSA = { id: 'aaaaaaaa-0000-4000-8000-000000000001', titulo: 'Salário em SP', criada_em: data, atualizada_em: data, usa_curriculo: false };
export const SEGUNDA = { ...CONVERSA, id: 'aaaaaaaa-0000-4000-8000-000000000002', titulo: 'Licença' };

export const pergunta = (texto: string, id = 'p1') => ({
  id,
  papel: 'usuaria',
  texto,
  criada_em: data,
  aprovada: false,
  bloqueada: false,
  pergunta_id: null,
});

export const respostaDaArtemis = (texto: string, perguntaId = 'p1') => ({
  ...pergunta(texto, `r-${perguntaId}`),
  papel: 'artemis',
  aprovada: true,
  pergunta_id: perguntaId,
});

export const pagina = (itens: object[], proximo: string | null = null) => responder(200, { itens, proximo });
export const detalhe = (mensagens: object[] = [], conversa = CONVERSA) => responder(200, { ...conversa, mensagens });
export const respondida = (texto: string, resposta: string, id = 'p1'): RespostaFalsa => ({
  status: 201,
  corpo: { pergunta: pergunta(texto, id), resposta: respostaDaArtemis(resposta, id) },
});

/** Como o backend: a pergunta respondida passa a estar no histórico da conversa. */
export const gravando = (rotas: ReturnType<typeof servidorFalso>['rotas'], texto: string, resposta: string) => () => {
  rotas[ABRIR] = detalhe([pergunta(texto), respostaDaArtemis(resposta)]);
  return respondida(texto, resposta);
};

export const caminhoDa = (conversa = CONVERSA) => `/v1/conversas/${conversa.id}`;
export const PERGUNTAR = `POST ${caminhoDa()}/mensagens`;
export const ABRIR = `GET ${caminhoDa()}`;

/** O app em `caminho`, logada, com as rotas de conversas simuladas. */
export async function abrirOraculo(caminho = '/oraculo', rotas: Parameters<typeof servidorFalso>[0] = {}) {
  const servidor = servidorFalso({
    'GET /v1/conta': conta(USUARIA),
    'GET /v1/conversas': pagina([]),
    'GET /v1/curriculo': responder(404, { detail: 'Currículo não encontrado' }),
    'POST /v1/conversas': responder(201, CONVERSA),
    [ABRIR]: detalhe(),
    ...rotas,
  });
  const tela = montar(caminho);
  await screen.findByRole('heading', { level: 1, name: 'Oráculo de Carreira' });
  // Os efeitos rodam depois de a tela aparecer: sem isso, o teste pode digitar antes de ela escutar.
  await act(async () => {});
  return { ...tela, servidor };
}

export const campo = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Mensagem para a Artemis' });
export const botaoEnviar = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Enviar mensagem' });
export const historico = () => screen.getByRole('log');
/** Texto de cada mensagem mostrada, na ordem. */
export const mensagens = () => within(historico()).queryAllByRole('listitem').map((item) => item.textContent);
export const BOAS_VINDAS =
  'Oi, eu sou a Artemis. O que você quer saber sobre salário na sua área ou sobre seus direitos no trabalho?';
export const ESPERA = 'Artemis está consultando as fontes. Pode levar até um minuto.';
export const OCUPADA = 'A Artemis ainda está respondendo sua pergunta anterior. Espere um pouco e envie de novo.';
