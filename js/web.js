// ILUSTRAX: compartir manuales, buscar, filtrar por temas, idioma de los manuales y galería. Sin cookies ni servicios externos.
(function () {
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s, d) { return [].slice.call((d || document).querySelectorAll(s)); };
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
  $$('.compartir').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = new URL(b.dataset.url, location.href).href;
      if (!navigator.share) { copiar(url, b.dataset.copiado); return; }
      navigator.share({ title: b.dataset.titulo, text: b.dataset.titulo, url: url }).catch(function (e) {
        if (e.name !== 'AbortError') copiar(url, b.dataset.copiado);
      });
    });
  });

  // Idioma elegido por el visitante: se guarda solo en su navegador y se usa al volver a la portada.
  $$('.lista-idiomas a').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('idioma', a.lang === 'ca-valencia' ? 'va' : a.lang); } catch (e) {} });
  });

  // Menús desplegables: se cierran al tocar fuera o con Escape
  var menus = $$('.selector-idioma, .menu-movil');
  document.addEventListener('click', function (ev) { menus.forEach(function (m) { if (!m.contains(ev.target)) m.open = false; }); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') menus.forEach(function (m) { m.open = false; }); });

  // Buscador (apps y manuales) y filtros por tema (apps)
  var llano = function (t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''); };
  var campo = $('#buscar'), filtros = $('#filtros'), tema = 'todas';
  function pintar() {
    var q = llano(campo.value), n = 0;
    $$('#lista > article').forEach(function (a) {
      var ok = llano(a.dataset.nombre).indexOf(q) >= 0 && (tema === 'todas' || a.dataset.temas.split(' ').indexOf(tema) >= 0);
      a.hidden = !ok; if (ok) n++;
    });
    $('#nada').hidden = n > 0;
    var c = $('#cuenta'); if (c) c.textContent = n + ' ' + (n === 1 ? c.dataset.una : c.dataset.varias);
  }
  function elegir(t) {
    tema = /^[a-z]+$/.test(t) && filtros.querySelector('[data-tema="' + t + '"]') ? t : 'todas';
    $$('button', filtros).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tema === tema); });
    pintar();
  }
  if (campo) campo.addEventListener('input', pintar);
  if (filtros) {
    filtros.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      elegir(b.dataset.tema);
      history.replaceState(null, '', tema === 'todas' ? location.pathname + location.search : '#' + tema);
    });
    window.addEventListener('hashchange', function () { elegir(location.hash.slice(1)); });
    elegir(location.hash.slice(1));
  }

  // Manuales: idioma general y desplegable de otros idiomas
  $$('.otros').forEach(function (d) {
    d.addEventListener('toggle', function () { d.parentNode.querySelector('.panel').hidden = !d.open; });
  });
  var sel = $('#idioma-man');
  function idioma() {
    var raiz = $('#lista').dataset.raiz;
    $$('.fman').forEach(function (f) {
      var man = JSON.parse(f.dataset.man), i = man[sel.value] ? sel.value : 'es', m = man[i], url = raiz + 'manuales/' + m[0];
      f.querySelector('.b-ver').href = url;
      var b = f.querySelector('.b-baj'); b.href = url; b.download = 'ilustrax-' + f.id + '-manual-' + i + '.pdf';
      var c = f.querySelector('.compartir'); c.dataset.url = url; c.dataset.titulo = c.dataset.titulo.replace(/\([^)]*\)$/, '(' + m[2] + ')');
      f.querySelector('.tam .bandera').src = raiz + 'img/banderas/' + i + '.svg';
      f.querySelector('.tam-t').textContent = 'PDF · ' + m[1];
    });
  }
  if (sel) { sel.addEventListener('change', idioma); idioma(); }

  // Galería ampliable
  var visor = $('#visor'), fotos = $$('.galeria img'), n = 0;
  if (visor && fotos.length) {
    var ver = function (k) {
      n = (k + fotos.length) % fotos.length;
      visor.querySelector('img').src = fotos[n].src;
      visor.querySelector('figcaption').textContent = fotos[n].parentNode.querySelector('figcaption').textContent;
    };
    fotos.forEach(function (f, k) {
      f.tabIndex = 0; f.setAttribute('role', 'button'); f.alt = f.parentNode.querySelector('figcaption').textContent;
      var abrir = function () { ver(k); visor.showModal(); };
      f.addEventListener('click', abrir);
      f.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') abrir(); });
    });
    visor.querySelector('.v-a').addEventListener('click', function () { ver(n - 1); });
    visor.querySelector('.v-s').addEventListener('click', function () { ver(n + 1); });
    visor.querySelector('.v-x').addEventListener('click', function () { visor.close(); });
    visor.addEventListener('click', function (ev) { if (ev.target === visor) visor.close(); });
    visor.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowLeft') ver(n - 1); if (ev.key === 'ArrowRight') ver(n + 1); });
  }
})();
