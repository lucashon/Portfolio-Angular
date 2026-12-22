// Aplica o tema salvo antes do Angular carregar, para a página não piscar.
// Fica em arquivo separado porque a CSP do site bloqueia scripts inline.
try {
  var mode = localStorage.getItem('theme');
  if (mode === 'light' || mode === 'dark') document.documentElement.setAttribute('data-theme', mode);
} catch (e) {}
