/*
 * Aplica o tema antes da primeira pintura, para a tela não piscar clara. Script clássico e bloqueante,
 * carregado no <head> antes do CSS (sem script inline, para caber numa CSP com script-src 'self').
 * Repete lerPreferencia e resolverTema de src/dominio/tema.ts; src/dominio/temaJs.test.ts confere que dizem o mesmo.
 * Depois o app (adaptadores/temaNoNavegador.ts) assume daqui.
 */
/* global window, document */
(function () {
  var preferencia = 'automatico';
  try {
    var guardado = window.localStorage.getItem('artemis:tema');
    if (guardado === 'claro' || guardado === 'escuro') preferencia = guardado;
  } catch {
    // Sem acesso ao armazenamento (modo privado): vale o Automático.
  }
  // Sem matchMedia (navegador antigo ou ambiente limitado): o sistema conta como claro, como no adaptador.
  var sistemaEscuro =
    typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var tema = preferencia === 'automatico' ? (sistemaEscuro ? 'escuro' : 'claro') : preferencia;
  document.documentElement.dataset.tema = tema;
  var barra = document.querySelector('meta[name="theme-color"]');
  if (barra) barra.setAttribute('content', tema === 'escuro' ? '#121214' : '#f5f2e9');
  var icone = document.querySelector('link[rel="icon"]');
  if (icone) icone.setAttribute('href', tema === 'escuro' ? '/marca/favicon-escuro.png' : '/marca/favicon.png');
})();
