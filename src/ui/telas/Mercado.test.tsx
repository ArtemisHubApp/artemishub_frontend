import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { violacoesDeAcessibilidade } from '../../testes/axe';
import { ESTATISTICO_NA_API, faixaNaApi, ROTAS_DO_PERFIL, SEM_DADOS_NA_API } from '../../testes/mercado';
import { montar } from '../../testes/montar';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

async function abrir(rotas = {}) {
  const servidor = servidorFalso({ 'GET /v1/conta': conta(), ...ROTAS_DO_PERFIL, ...rotas });
  const tela = montar('/mercado');
  await screen.findByRole('heading', { level: 1, name: 'Seu valor, com dados' });
  return { ...tela, servidor };
}

const faixa = () => screen.getByRole('region', { name: 'Faixa de mercado' });
/** Os valores ficam em elementos próprios (para não quebrar a linha): confere o texto do bloco. */
const faixaMostra = (texto: RegExp) => waitFor(() => expect(faixa().textContent).toMatch(texto));

describe('Salários & Mercado', () => {
  it('abre com o cargo e o estado do perfil e mostra a faixa com a fonte', async () => {
    const { container } = await abrir();
    await faixaMostra(/Analista de desenvolvimento de sistemas na Bahia: a mediana é R\$ 4\.800\./);
    expect(faixa().textContent).toContain('Metade ganha entre R$ 3.900 e R$ 6.200 de salário bruto.');
    expect(faixa().textContent).toContain('Fonte: RAIS Vínculos 2025 (MTE/PDET), setor privado, ocupações STEM.');
    expect(screen.getByRole<HTMLSelectElement>('combobox', { name: 'Estado' }).value).toBe('BA');
    expect(screen.getByRole<HTMLInputElement>('combobox', { name: 'Cargo' }).value).toBe('Analista de desenvolvimento de sistemas');
    expect(await violacoesDeAcessibilidade(container)).toEqual([]);
  });

  it('o salário vira reais ao digitar, mostra a distância e nunca sai do navegador', async () => {
    const { servidor } = await abrir();
    await faixaMostra(/a mediana é R\$ 4\.800/);
    const campo = screen.getByRole<HTMLInputElement>('textbox', { name: /Seu salário bruto mensal/ });
    await userEvent.type(campo, '2500');
    expect(campo.value).toBe('R$ 2.500');
    const resultado = screen.getByRole('status');
    expect(resultado.textContent).toBe(
      'Você está 48% abaixo da mediana. Há espaço para pedir um ajuste, e esses dados sustentam o pedido.',
    );
    expect(within(resultado).getByText('48% abaixo').tagName).toBe('MARK');
    expect(JSON.stringify(servidor.pedidos)).not.toMatch(/2500|2\.500/);
  });

  it('busca outro cargo e escolhe pelo teclado', async () => {
    const { servidor } = await abrir({
      'GET /v1/mercado/ocupacoes?termo=estat': responder(200, { ocupacoes: [ESTATISTICO_NA_API] }),
      'GET /v1/mercado/faixa?cbo_familia=2111&uf=BA': responder(200, faixaNaApi({ cbo_familia: '2111' })),
    });
    await faixaMostra(/a mediana é/);
    const cargo = screen.getByRole('combobox', { name: 'Cargo' });
    await userEvent.clear(cargo);
    await userEvent.type(cargo, 'estat');
    await screen.findByRole('option', { name: 'Estatístico' });
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await faixaMostra(/Estatístico na Bahia/);
    expect(servidor.quantos('GET /v1/mercado/faixa?cbo_familia=2111&uf=BA')).toBe(1);
  });

  it('troca o estado e pede a faixa de novo', async () => {
    const { servidor } = await abrir({
      'GET /v1/mercado/faixa?cbo_familia=2124&uf=SP': responder(200, faixaNaApi({ uf_pedida: 'SP', uf_usada: 'SP' })),
    });
    await faixaMostra(/na Bahia/);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estado' }), 'SP');
    await faixaMostra(/em São Paulo: a mediana/);
    expect(servidor.quantos('GET /v1/mercado/faixa?cbo_familia=2124&uf=SP')).toBe(1);
  });

  it('estado com poucos vínculos mostra os números do Brasil e avisa', async () => {
    await abrir({ 'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA': responder(200, faixaNaApi({ uf_usada: 'BR' })) });
    expect(await within(faixa()).findByText('Números do Brasil todo: a Bahia tem poucos vínculos neste cargo.')).toBeTruthy();
    expect(faixa().textContent).toContain('no Brasil: a mediana');
  });

  it('cargo sem dados diz isso e não mostra números', async () => {
    await abrir({ 'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA': responder(200, SEM_DADOS_NA_API) });
    expect(
      await screen.findByText('Ainda não há vínculos suficientes da RAIS para este cargo, nem no Brasil todo. Tente um cargo parecido.'),
    ).toBeTruthy();
    expect(screen.queryByText(/a mediana é/)).toBeNull();
    expect(screen.queryByRole('region', { name: 'Mulheres e homens neste recorte' })).toBeNull();
  });

  it('falha ao consultar oferece tentar de novo', async () => {
    const { servidor } = await abrir({ 'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA': responder(503, { detail: 'x' }) });
    await screen.findByText('Não deu para consultar os salários agora.');
    servidor.rotas['GET /v1/mercado/faixa?cbo_familia=2124&uf=BA'] = responder(200, faixaNaApi());
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await faixaMostra(/a mediana é R\$ 4\.800/);
  });

  it('cargo que a busca não acha ou que falha: avisa em vez de ficar em silêncio', async () => {
    const { servidor } = await abrir({
      'GET /v1/mercado/ocupacoes?termo=xyzw': responder(200, { ocupacoes: [] }),
      'GET /v1/mercado/ocupacoes?termo=falha': responder(503, { detail: 'x' }),
    });
    const campo = screen.getByRole<HTMLInputElement>('combobox', { name: 'Cargo' });
    fireEvent.change(campo, { target: { value: 'xyzw' } });
    expect((await screen.findByText(/Não encontramos esse cargo/)).closest('[role="status"]')).toBeTruthy();
    fireEvent.change(campo, { target: { value: 'falha' } });
    expect(await screen.findByText('Não deu para buscar agora. Tente de novo em instantes.')).toBeTruthy();
    expect(servidor.quantos('GET /v1/mercado/ocupacoes?termo=falha')).toBe(1);
  });

  it('mulheres e homens: a diferença bruta, com o aviso; sem um dos recortes, o bloco some', async () => {
    await abrir();
    const bloco = await screen.findByRole('region', { name: 'Mulheres e homens neste recorte' });
    expect(bloco.textContent).toContain('Mulheres ganham 10% menos que homens neste recorte.');
    expect(bloco.textContent).toContain('A diferença é bruta');
  });

  it('sem o recorte de mulheres, não há comparação', async () => {
    const sem = faixaNaApi();
    await abrir({
      'GET /v1/mercado/faixa?cbo_familia=2124&uf=BA': responder(200, { ...sem, por_sexo: { ...sem.por_sexo, feminino: null } }),
    });
    await faixaMostra(/a mediana é/);
    expect(screen.queryByRole('region', { name: 'Mulheres e homens neste recorte' })).toBeNull();
  });

  it('a barra "Negocie com dados" leva ao Oráculo', async () => {
    await abrir();
    expect(await screen.findByRole('complementary', { name: 'Negocie com dados' })).toBeTruthy();
    await userEvent.click(await screen.findByRole('link', { name: 'Treinar a negociação' }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Oráculo de Carreira' })).toBeTruthy());
  });

  it('sem cargo no perfil, pede para escolher um', async () => {
    await abrir({ 'GET /v1/perfil': responder(200, { ...faixaVazia() }) });
    expect(await screen.findByText('Escolha um cargo para ver a faixa.')).toBeTruthy();
  });
});

function faixaVazia() {
  return {
    situacao: [],
    formacao: null,
    areas: [],
    cargo: null,
    experiencia: null,
    uf: null,
    alvo: null,
    onboarding: 'concluido',
    atualizado_em: null,
  };
}
