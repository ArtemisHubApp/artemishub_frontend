import { expect, TEMAS, test } from './fixture';
import { TELAS } from './telas';

const CRIAR_CONTA = TELAS.find((tela) => tela.caminho === '/criar-conta');
if (!CRIAR_CONTA) throw new Error('Falta a tela Criar conta em e2e/telas.ts');

/** "Li e concordo com o Aviso de Privacidade" é um texto corrido: nunca vira duas linhas soltas com vão entre elas. */
for (const tema of TEMAS) {
  for (const largura of [320, 375, 390, 430]) {
    test(`Criar conta · ${tema}: o aceite do aviso fica junto, sem vão, a ${largura} px`, async ({ page, abrir }) => {
      await page.setViewportSize({ width: largura, height: 800 });
      await abrir(CRIAR_CONTA, tema);
      const caixa = page.getByRole('checkbox', { name: /Li e concordo/ });
      const link = page.getByRole('link', { name: 'Aviso de Privacidade' });
      const [c, l] = await Promise.all([caixa.boundingBox(), link.boundingBox()]);
      if (!c || !l) throw new Error('Sem caixa ou link na tela');
      // O link começa na linha da caixa ou na seguinte, a uma linha de texto (24 px) de distância, não a um alvo de 44 px.
      expect(l.y - c.y, 'o link não pode cair longe da caixa').toBeLessThanOrEqual(30);
      // Duas linhas de texto no máximo: 2 x 24 px, mais folga.
      const altura = await caixa.evaluate((el) => el.closest('div')?.getBoundingClientRect().height ?? 0);
      expect(altura).toBeLessThanOrEqual(56);
    });
  }
}
