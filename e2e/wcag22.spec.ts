import { expect, TEMAS, test } from './fixture';
import { telasAuditadas } from './telas';

/** Telas sem o link "Pular para o conteúdo", cada uma com o motivo. */
const TELA_CURTA = 'Tela de uma tarefa só, com poucos controles antes do conteúdo: não há bloco repetido para pular (WCAG 2.4.1).';
const SEM_PULAR: Record<string, string> = {
  '/entrar': TELA_CURTA,
  '/criar-conta': TELA_CURTA,
  '/privacidade': TELA_CURTA,
  '/boas-vindas': TELA_CURTA,
};

/**
 * Telas medidas com o texto a 200% (WCAG 1.4.4). Começou por Entrar (frontend#68); nas telas logadas a medida ainda
 * oscila e a Rede Artemis passa da largura no computador, o que fica para issue própria antes de estender a lista.
 */
const COM_TEXTO_200 = new Set(['/entrar']);

/** No Safari (e no WebKit do macOS) o Tab não foca links, só campos; links vão com Option+Tab. O teste de teclado só vale no Chromium. */
const SO_CHROMIUM = 'No WebKit o Tab não foca links (comportamento do Safari, depende do sistema): o teste de teclado só roda no Chromium.';

for (const tela of telasAuditadas()) {
  for (const tema of TEMAS) {
    test.describe(`${tela.nome} · ${tema}`, () => {
      test('o primeiro Tab foca "Pular para o conteúdo"', async ({ page, abrir }) => {
        test.skip(test.info().project.name.startsWith('safari'), SO_CHROMIUM);
        test.skip(tela.caminho in SEM_PULAR, SEM_PULAR[tela.caminho]);
        await abrir(tela, tema);
        await page.keyboard.press('Tab');
        const foco = page.locator(':focus');
        await expect(foco).toHaveAccessibleName('Pular para o conteúdo');
        await expect(foco).toBeVisible();
      });

      test('o foco do teclado é visível', async ({ page, abrir }) => {
        test.skip(test.info().project.name.startsWith('safari'), SO_CHROMIUM);
        await abrir(tela, tema);
        await page.keyboard.press('Tab');
        if (!(tela.caminho in SEM_PULAR)) await page.keyboard.press('Tab');
        const visivel = await page.evaluate(() => {
          const estilo = getComputedStyle(document.activeElement ?? document.body);
          const contorno = estilo.outlineStyle !== 'none' && Number.parseFloat(estilo.outlineWidth) > 0;
          return contorno || estilo.boxShadow !== 'none';
        });
        expect(visivel, 'o elemento focado precisa de contorno ou sombra de foco').toBe(true);
      });

      test('sem rolagem lateral a 320 px (reflow)', async ({ page, abrir }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await abrir(tela, tema);
        const { rolagem, largura } = await page.evaluate(() => ({
          rolagem: document.documentElement.scrollWidth,
          largura: document.documentElement.clientWidth,
        }));
        expect(rolagem).toBeLessThanOrEqual(largura);
      });

      test('sem rolagem lateral com o texto a 200% (WCAG 1.4.4)', async ({ page, abrir }) => {
        test.skip(!COM_TEXTO_200.has(tela.caminho), 'Tela ainda fora da medida do texto a 200%.');
        await abrir(tela, tema);
        await page.evaluate(() => {
          document.documentElement.style.fontSize = '200%';
        });
        // Com o texto maior, o navegador pode pedir pesos da fonte que ainda não baixou; a medida vale depois deles.
        await page.evaluate(() => document.fonts.ready);
        const { rolagem, largura } = await page.evaluate(() => ({
          rolagem: document.documentElement.scrollWidth,
          largura: document.documentElement.clientWidth,
        }));
        expect(rolagem).toBeLessThanOrEqual(largura);
      });
    });
  }
}
