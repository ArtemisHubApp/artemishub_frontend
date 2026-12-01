import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  abrirOraculo, ABRIR, campo, CONVERSA, detalhe, historico, OUTRA, pergunta, PERGUNTAR, respondida, respostaDaArtemis,
} from '../../testes/conversas';
import { adiado, conta } from '../../testes/servidorFalso';

const ENDERECO = `/oraculo/${CONVERSA.id}`;
const INDISPONIVEL = 'Não consigo analisar o seu currículo agora. Tente de novo daqui a pouco.';
const PERGUNTA = 'o que meu currículo mostra?';
const falhou = [pergunta(PERGUNTA), respostaDaArtemis(INDISPONIVEL)];
const tentar = () => screen.queryByRole<HTMLButtonElement>('button', { name: 'Tentar de novo' });
const botao = () => screen.getByRole('button', { name: 'Tentar de novo' });

describe('Análise do currículo indisponível', () => {
  it('"Tentar de novo" reenvia a mesma pergunta uma vez, sem mexer no que ela está digitando', async () => {
    const resposta = adiado();
    const { servidor } = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe(falhou), [PERGUNTAR]: () => resposta.promessa });
    await screen.findByText(INDISPONIVEL);
    await userEvent.type(campo(), 'outro texto');
    await userEvent.dblClick(botao());
    await waitFor(() => expect(servidor.quantos(PERGUNTAR)).toBe(1));
    expect(tentar()).toBeNull();
    expect(document.activeElement).toBe(campo());
    resposta.resolver(respondida(PERGUNTA, 'análise pronta', 'p2'));
    expect(await within(historico()).findByText('análise pronta')).toBeTruthy();
    expect(servidor.pedidos.find((p) => p.rota === PERGUNTAR)?.corpo).toEqual({ pergunta: PERGUNTA });
    expect(campo().value).toBe('outro texto');
    expect(tentar()).toBeNull();
  });

  it.each([
    ['não é a última', [...falhou, pergunta('oi', 'p2'), respostaDaArtemis('olá', 'p2')]],
    ['o texto é outro', [pergunta(PERGUNTA), respostaDaArtemis(`${INDISPONIVEL} Mais.`)]],
    ['foi ela quem escreveu', [pergunta(INDISPONIVEL)]],
  ])('sem botão quando %s', async (_, mensagens) => {
    await abrirOraculo(ENDERECO, { [ABRIR]: detalhe(mensagens) });
    await waitFor(() => expect(historico().querySelectorAll('li')).toHaveLength(mensagens.length));
    expect(tentar()).toBeNull();
  });

  it('com outra conta no cookie, não reenvia', async () => {
    const { servidor } = await abrirOraculo(ENDERECO, { [ABRIR]: detalhe(falhou) });
    await screen.findByText(INDISPONIVEL);
    servidor.rotas['GET /v1/conta'] = conta(OUTRA);
    await userEvent.click(botao());
    expect(await screen.findByText(/A conta aberta neste navegador mudou/)).toBeTruthy();
    expect(servidor.quantos(PERGUNTAR)).toBe(0);
  });
});
