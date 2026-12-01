import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CONVERSA, caminhoDa } from './conversas';
import { responder } from './servidorFalso';

/** Currículo inventado: nada aqui é de uma pessoa de verdade. */
export const TEXTO_LIDO = 'Ana Exemplo\nRua Exemplo, 100\nana@example.com\nAnalista de sistemas';
export const LEITURA = {
  texto: TEXTO_LIDO,
  origem: 'pdf_texto',
  modelo: 'pymupdf',
  trechos: [
    { categoria: 'nome', texto: 'Ana Exemplo' },
    { categoria: 'endereco', texto: 'Rua Exemplo, 100' },
    { categoria: 'email', texto: 'ana@example.com' },
  ],
};
export const GUARDADO = {
  texto: 'Analista de sistemas\nEmpresa Fictícia',
  origem: 'pdf_texto',
  modelo: 'pymupdf',
  atualizado_em: '2026-12-01T12:00:00Z',
};
export const LER = 'POST /v1/curriculo/leitura';
export const SALVAR = 'PUT /v1/curriculo';
export const VER = 'GET /v1/curriculo';
export const APAGAR = 'DELETE /v1/curriculo';
export const AJUSTAR = `PATCH ${caminhoDa()}`;
export const ajustada = (usa: boolean) => responder(200, { ...CONVERSA, usa_curriculo: usa });

/** Rotas de um envio que dá certo na conversa de teste. */
export const ENVIO_OK = { [LER]: responder(200, LEITURA), [SALVAR]: responder(200, GUARDADO), [AJUSTAR]: ajustada(true) };

export const arquivo = (nome = 'curriculo-ficticio.pdf', tipo = 'application/pdf') =>
  new File(['conteúdo inventado'], nome, { type: tipo });

export const clipe = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Anexar currículo' });
export const seletor = () => screen.getByLabelText<HTMLInputElement>('Arquivo do currículo');
export const clicar = (nome: string | RegExp) => userEvent.click(screen.getByRole('button', { name: nome }));
export const painel = () => screen.findByRole('dialog', { name: 'Confira o texto' });

export async function enviarArquivo(escolhido = arquivo()) {
  await userEvent.click(clipe());
  await userEvent.upload(seletor(), escolhido);
}
