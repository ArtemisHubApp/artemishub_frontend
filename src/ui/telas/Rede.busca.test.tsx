import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { definirLargura } from '../../testes/largura';
import { montar } from '../../testes/montar';
import { DA_BIA, pagina, ROTAS_DA_REDE } from '../../testes/rede';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

async function abrir(caminho = '/rede', rotas = {}) {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), ...ROTAS_DA_REDE, ...rotas });
  const tela = montar(caminho);
  await screen.findByRole('heading', { level: 1, name: 'Juntas, a gente vai mais longe' });
  await screen.findByRole('article', { name: 'Ana' });
  return { ...tela, servidor };
}

const busca = () => screen.getByRole('searchbox', { name: 'Buscar na Rede' });
const filtro = (nome: string) =>
  within(screen.getByRole('group', { name: 'Filtrar por tema' })).getByRole('button', { name: nome });

describe('Rede Artemis: busca e criar no celular', () => {
  it('buscar pede ao backend com ?busca= e mostra só o que achou', async () => {
    const { servidor } = await abrir('/rede', {
      'GET /v1/rede/publicacoes?busca=suporte': responder(200, pagina([DA_BIA])),
    });
    await userEvent.type(busca(), 'suporte');
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1));
    expect(servidor.quantos('GET /v1/rede/publicacoes?busca=suporte')).toBe(1);
  });

  it('a busca continua ao trocar de tema, e o ✕ limpa', async () => {
    servidorFalso({
      'GET /v1/conta': conta(),
      ...ROTAS_DA_REDE,
      'GET /v1/rede/publicacoes?busca=suporte': responder(200, pagina([DA_BIA])),
      'GET /v1/rede/publicacoes?tema=trocas&busca=suporte': responder(200, pagina([DA_BIA])),
    });
    montar('/rede?busca=suporte');
    await screen.findByRole('article', { name: 'Bia' });
    expect((busca() as HTMLInputElement).value).toBe('suporte');
    await userEvent.click(filtro('Trocas'));
    await waitFor(() => expect(filtro('Trocas').getAttribute('aria-pressed')).toBe('true'));
    expect((busca() as HTMLInputElement).value).toBe('suporte');
    await userEvent.click(screen.getByRole('button', { name: 'Limpar busca' }));
    expect((busca() as HTMLInputElement).value).toBe('');
  });

  it('sem resultado: diz o termo e oferece criar', async () => {
    await abrir('/rede', { 'GET /v1/rede/publicacoes?busca=xyz': responder(200, pagina([])) });
    await userEvent.type(busca(), 'xyz');
    expect(await screen.findByText('Nada sobre “xyz” ainda.')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Criar publicação' }).length).toBeGreaterThan(0);
  });

  it('no celular, criar é um + e o formulário abre numa folha que fecha com Esc', async () => {
    definirLargura(375);
    const { container } = await abrir();
    const mais = screen.getByRole('button', { name: 'Criar publicação' });
    expect(mais.textContent?.trim()).toBe('');
    await userEvent.click(mais);
    const folha = screen.getByRole('dialog', { name: 'Nova publicação' });
    expect(within(folha).getByText(/PNG, JPG ou WebP, até 5 MB/)).toBeTruthy();
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
    fireEvent.keyDown(folha, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Criar publicação' })));
  });

  it('no celular, o Tab não sai da folha', async () => {
    definirLargura(375);
    await abrir();
    await userEvent.click(screen.getByRole('button', { name: 'Criar publicação' }));
    const folha = screen.getByRole('dialog', { name: 'Nova publicação' });
    const texto = within(folha).getByRole('textbox', { name: 'O que você quer compartilhar?' });
    const publicar = within(folha).getByRole('button', { name: 'Publicar' });
    publicar.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(texto);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(publicar);
  });

  it('no computador, o botão tem texto e o formulário abre num modal', async () => {
    definirLargura(1440);
    await abrir();
    await userEvent.click(screen.getByRole('button', { name: 'Criar publicação' }));
    expect(screen.getByRole('dialog', { name: 'Nova publicação' })).toBeTruthy();
    expect(screen.getByRole('form', { name: 'Nova publicação' })).toBeTruthy();
  });
});
