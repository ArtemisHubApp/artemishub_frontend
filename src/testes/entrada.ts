import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * No celular, Entrar abre nas boas-vindas; quem só quer o formulário toca em "Já tenho conta". Com aviso, erro
 * ou envio pendente o formulário já está aberto e o botão não existe; no computador também não.
 */
export async function abrirFormularioDeEntrar(): Promise<void> {
  await screen.findByRole('heading', { level: 1, name: 'Mire mais alto na sua carreira' });
  const botao = screen.queryByRole('button', { name: 'Já tenho conta' });
  if (botao) await userEvent.click(botao);
}
