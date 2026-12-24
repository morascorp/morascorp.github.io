// Medición de visitas con Umami. Sin cookies y sin datos personales.
// ID: el código del sitio en Umami, compartido con los demás juegos; por eso cada aviso empieza con "Mapa: ".
(() => {
  const ID = '772d0903-e0e6-43b1-8e0e-797f010ed645', SCRIPT = 'https://cloud.umami.is/script.js';
  const guarda = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };

  // Abrir la página con ?yo una vez evita que se cuenten las visitas de ese aparato; ?contar lo revierte.
  const q = new URLSearchParams(location.search);
  if (q.has('yo')) guarda('umami.disabled', '1');
  if (q.has('contar')) guarda('umami.disabled', '');
  if (!ID || location.hostname !== 'morascorp.github.io') return; // las copias de prueba no cuentan

  const cola = [];
  const envia = (n, d) => window.umami ? window.umami.track('Mapa: ' + n, d) : cola.push(['Mapa: ' + n, d]);
  const s = document.createElement('script');
  s.src = SCRIPT;
  s.dataset.websiteId = ID;
  s.dataset.excludeSearch = 'true';
  s.onload = () => { while (window.umami && cola.length) window.umami.track(...cola.shift()); };
  document.head.append(s);

  // Lo que pasa en el juego. "Jugó" sale una sola vez por visita, con el primer paso.
  let jugo = false;
  addEventListener('juego', e => {
    const [n, d] = e.detail;
    if (n === 'Empezó un mapa' && !jugo) { jugo = true; envia('Jugó', d); }
    envia(n, d);
  });

  // Tiempo con la página a la vista. Umami calcula la duración entre el primer y el último aviso.
  const marcas = [[10, '10 segundos'], [30, '30 segundos'], [60, '1 minuto'], [180, '3 minutos'], [300, '5 minutos'], [600, '10 minutos'], [1200, '20 minutos'], [1800, '30 minutos']];
  let total = 0, desde = document.hidden ? 0 : performance.now(), ultimo = 0;
  const seg = () => (total + (desde ? performance.now() - desde : 0)) / 1000;
  setInterval(() => {
    while (!document.hidden && marcas.length && seg() >= marcas[0][0]) envia('Se quedó ' + marcas.shift()[1]);
  }, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { desde = performance.now(); return; }
    total = seg() * 1000; desde = 0;
    if (total / 1000 - ultimo >= 5) { ultimo = total / 1000; envia('Salió', { segundos: Math.round(ultimo), jugo: jugo ? 'sí' : 'no' }); }
  });
})();
