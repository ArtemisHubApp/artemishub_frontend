import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { faixaNaApi, ROTAS_DO_PERFIL } from '../../testes/mercado';
import { montar } from '../../testes/montar';
import { conta, responder, servidorFalso } from '../../testes/servidorFalso';

const faixa = () => screen.getByRole('region', { name: 'Faixa de mercado' });

describe('Salários & Mercado aberto pelo card de uma vaga', () => {
  it('usa o cargo, a família da CBO e o estado da URL, e não busca o cargo do perfil', async () => {
    const naUrl = 'GET /v1/mercado/faixa?cbo_familia=2124&uf=SP';
    const servidor = servidorFalso({
      'GET /v1/conta': conta(),
      ...ROTAS_DO_PERFIL,
      [naUrl]: responder(200, faixaNaApi({ uf_pedida: 'SP', uf_usada: 'SP' })),
    });
    montar('/mercado?cbo=212410&uf=SP&cargo=Engenheira+de+dados');
    await screen.findByRole('heading', { level: 1, name: 'Seu valor, com dados' });
    await waitFor(() =>
      expect(faixa().textContent).toMatch(/Engenheira de dados em São Paulo: a mediana é R\$ 4\.800/),
    );
    expect(screen.getByRole<HTMLInputElement>('combobox', { name: 'Cargo' }).value).toBe('Engenheira de dados');
    expect(screen.getByRole<HTMLSelectElement>('combobox', { name: 'Estado' }).value).toBe('SP');
    expect(servidor.quantos(naUrl)).toBeGreaterThan(0);
    expect(servidor.pedidos.some((p) => p.rota.startsWith('GET /v1/mercado/ocupacoes'))).toBe(false);
  });

  it('ignora CBO e estado inválidos e segue com o perfil', async () => {
    servidorFalso({ 'GET /v1/conta': conta(), ...ROTAS_DO_PERFIL });
    montar('/mercado?cbo=abc&uf=ZZ');
    await screen.findByRole('heading', { level: 1, name: 'Seu valor, com dados' });
    await waitFor(() => expect(faixa().textContent).toMatch(/Analista de desenvolvimento de sistemas na Bahia/));
  });
});
