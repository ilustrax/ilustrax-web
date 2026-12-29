// ILUSTRAX: compartir manuales y filtrar las apps por temas. Sin cookies ni servicios externos.
(function () {
  function aviso(texto) {
    var d = document.createElement('div');
    d.className = 'aviso-flotante'; d.setAttribute('role', 'status'); d.textContent = texto;
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2500);
  }
  function copiar(url, texto) {
    var manual = function () { window.prompt('', url); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { aviso(texto); }, manual);
    else manual();
  }
  document.querySelectorAll('.compartir').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = new URL(b.dataset.url, location.href).href;
      if (!navigator.share) { copiar(url, b.dataset.copiado); return; }
      navigator.share({ title: b.dataset.titulo, text: b.dataset.titulo, url: url }).catch(function (e) {
        if (e.name !== 'AbortError') copiar(url, b.dataset.copiado);
      });
    });
  });

  var filtros = document.getElementById('filtros');
  if (!filtros) return;
  var botones = filtros.querySelectorAll('button'), apps = document.querySelectorAll('#rejilla-apps .tarjeta');
  function filtrar(tema) {
    if (!filtros.querySelector('[data-tema="' + (/^[a-z]+$/.test(tema) ? tema : '-') + '"]')) tema = 'todas';
    botones.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tema === tema); });
    apps.forEach(function (a) { a.hidden = tema !== 'todas' && a.dataset.temas.split(' ').indexOf(tema) < 0; });
    return tema;
  }
  filtros.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    var t = filtrar(b.dataset.tema);
    history.replaceState(null, '', t === 'todas' ? location.pathname + location.search : '#' + t);
  });
  window.addEventListener('hashchange', function () { filtrar(location.hash.slice(1)); });
  filtrar(location.hash.slice(1));
})();
