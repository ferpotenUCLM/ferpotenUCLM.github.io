// Cada bloque reproduce en pequeño el algoritmo de un repositorio.
// Van separados con intenta(): si uno falla, los demás siguen funcionando.
const $ = id => document.getElementById(id);
const nuevo = (tag, props = {}, padre) => {
  const e = Object.assign(document.createElement(tag), props);
  if (padre) padre.appendChild(e);
  return e;
};
const azar = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const marca = (grupo, activo) => grupo.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === activo));
const intenta = f => { try { f(); } catch (e) { console.error(e); } };

/* Computación paralela: contar los registros con id 25 repartiendo los datos */
intenta(() => {
  const N = 240, r = azar(25), datos = Array.from({length: N}, () => r() < .11 ? 25 : 1 + Math.floor(r() * 24));
  const caja = $('par-datos'), celdas = datos.map(id => nuevo('i', {className: id === 25 ? 'pika' : ''}, caja));
  const TONOS = ['#1d3bb8', '#c2274b', '#0f7f74', '#7a3fb0'];
  let reloj;
  // Mismo reparto que calculateDistribution() en la versión MPI
  const reparte = p => { let o = 0; return Array.from({length: p}, (_, i) => { const n = Math.floor(N / p) + (i < N % p ? 1 : 0), t = {desde: o, n}; o += n; return t; }); };
  const pinta = (p, paso) => {
    const partes = reparte(p), sumas = partes.map(() => 0);
    partes.forEach((t, h) => { for (let k = 0; k < t.n; k++) {
      const c = celdas[t.desde + k], hecho = k < paso;
      c.style.setProperty('--h', hecho ? TONOS[h % 4] : '');
      c.classList.toggle('hecho', hecho);
      if (hecho && datos[t.desde + k] === 25) sumas[h]++;
    } });
    const total = sumas.reduce((a, b) => a + b, 0), fin = Math.ceil(N / p);
    $('par-suma').textContent = p === 1 ? `Un hilo cuenta ${total}` : `${sumas.join(' + ')} = ${total}`;
    $('par-pasos').textContent = paso < fin ? `Paso ${paso} de ${fin}` : p === 1 ? `${fin} pasos, uno por registro` : `${fin} pasos en lugar de ${N}`;
  };
  const corre = p => {
    clearInterval(reloj);
    let paso = 0; const fin = Math.ceil(N / p);
    pinta(p, 0);
    reloj = setInterval(() => { paso++; pinta(p, paso); if (paso >= fin) clearInterval(reloj); }, 20);
  };
  $('par-hilos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { marca($('par-hilos'), b); corre(+b.value); } });
  pinta(4, 60);
});

/* LbL-FAD en pequeño: centrar, elegir el píxel más brillante, proyectar y restar */
intenta(() => {
  const W = 56, H = 30, B = 16, FONDO = 11, r = azar(7), ruido = () => (r() + r() + r() - 1.5) * .05;
  const firma = [b => .9 + .5 * Math.sin(b / 4), b => .4 + b / 14, b => 1.2 - b / 20 + .3 * Math.cos(b / 2)];
  const raros = [[12, 17], [13, 17], [38, 21], [39, 21], [39, 22], [24, 26], [48, 14]];
  const img = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let a = .5 + .5 * Math.sin(x / 9 + Math.sin(y / 5)), b = .5 + .5 * Math.cos(y / 6 - x / 14);
    const s = 1 + a + b, m = [a / s, b / s, 1 / s], raro = raros.some(([p, q]) => p === x && q === y);
    img.push(Float64Array.from({length: B}, (_, i) => m[0] * firma[0](i) + m[1] * firma[1](i) + m[2] * firma[2](i) + ruido() + (raro ? (i % 2 ? .11 : -.11) : 0)));
  }
  const medio = new Float64Array(B);
  for (let j = 0; j < W * FONDO; j++) for (let i = 0; i < B; i++) medio[i] += img[j][i] / (W * FONDO);
  let c = img.map(p => p.map((v, i) => v - medio[i]));
  const brillo = p => p.reduce((s, v) => s + v * v, 0);
  const capas = [c.map(brillo)];
  for (let k = 0; k < 3; k++) {
    let jm = 0; for (let j = 1; j < W * FONDO; j++) if (capas[k][j] > capas[k][jm]) jm = j;
    const q = c[jm], bm = capas[k][jm];
    c = c.map(p => { const v = p.reduce((s, x, i) => s + x * q[i] / bm, 0); return p.map((x, i) => x - q[i] * v); });
    capas.push(c.map(brillo));
  }
  const lienzo = $('arco-img'), g = lienzo.getContext('2d'), E = 12;
  lienzo.width = W * E; lienzo.height = H * E;
  const RAMPA = [[22, 26, 43], [29, 59, 184], [122, 63, 176], [255, 194, 31], [255, 250, 225]];
  const tono = t => { const p = Math.min(.9999, t) * 4, i = Math.floor(p), f = p - i; return `rgb(${RAMPA[i].map((v, n) => Math.round(v + (RAMPA[i + 1][n] - v) * f))})`; };
  const pinta = k => {
    const m = capas[k], max = Math.max(...m), tau = 1.15 * Math.max(...m.slice(0, W * FONDO));
    const sobre = [];
    m.forEach((v, j) => { g.fillStyle = tono(Math.sqrt(v / max)); g.fillRect(j % W * E, Math.floor(j / W) * E, E, E); if (v > tau) sobre.push(j); });
    g.strokeStyle = '#fff'; g.lineWidth = 2.5;
    sobre.forEach(j => g.strokeRect(j % W * E - 2, Math.floor(j / W) * E - 2, E + 4, E + 4));
    const bien = sobre.filter(j => raros.some(([p, q]) => q * W + p === j)).length, falsas = sobre.length - bien;
    $('arco-txt').textContent = (k === 0 ? 'Imagen sin restar nada: ' : `Con ${k} ${k === 1 ? 'vector restado' : 'vectores restados'}: `)
      + `${bien} de las ${raros.length} anomalías detectadas` + (falsas ? ` y ${falsas} ${falsas === 1 ? 'falsa alarma' : 'falsas alarmas'}.` : ' y ninguna falsa alarma.');
  };
  $('arco-k').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { marca($('arco-k'), b); pinta(+b.value); } });
  pinta(3);
});

/* N reinas con vuelta atrás */
intenta(() => {
  const caja = $('rei-tablero');
  let n = 6, pasos = [], reloj;
  const busca = n => {
    const fila = [], out = [], vale = (f, c) => fila.every((q, i) => q !== c && Math.abs(q - c) !== f - i);
    const pon = f => {
      if (f === n) return true;
      for (let c = 0; c < n; c++) if (vale(f, c)) {
        fila.push(c); out.push({v: [...fila], quita: false});
        if (pon(f + 1)) return true;
        fila.pop(); out.push({v: [...fila], quita: true});
      }
      return false;
    };
    pon(0);
    return out;
  };
  const monta = () => {
    caja.textContent = '';
    caja.style.setProperty('--n', n);
    for (let i = 0; i < n * n; i++) nuevo('i', {className: (Math.floor(i / n) + i % n) % 2 ? 'osc' : ''}, caja);
    pasos = busca(n);
  };
  const pinta = k => {
    const v = k ? pasos[k - 1].v : [];
    [...caja.children].forEach((c, i) => { c.textContent = v[Math.floor(i / n)] === i % n ? '♛' : ''; });
    const quitadas = pasos.slice(0, k).filter(p => p.quita).length;
    $('rei-txt').textContent = `${k - quitadas} reinas colocadas y ${quitadas} retiradas${k === pasos.length ? ' hasta dar con la solución.' : '…'}`;
  };
  const corre = () => {
    clearInterval(reloj); let k = 0; pinta(0);
    const cada = Math.max(28, Math.min(260, 9000 / pasos.length));
    reloj = setInterval(() => { pinta(++k); if (k >= pasos.length) clearInterval(reloj); }, cada);
  };
  $('rei-n').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { marca($('rei-n'), b); n = +b.value; monta(); corre(); } });
  monta(); pinta(pasos.length);
});

/* Calculadora distribuida: el camino de un mensaje */
intenta(() => {
  const nodos = [...$('dis-ruta').children], f = $('dis-form');
  const orden = [0, 1, 2, 3, 2, 4, 0];
  const dice = ['El cliente publica la petición.', 'Kafka la guarda en calculator_requests.', 'La pasarela la lee y la valida.', 'El servidor Ice hace la cuenta.', 'La pasarela prepara la respuesta.', 'Kafka la guarda en calculator_responses.', 'El cliente recibe el resultado.'];
  let relojes = [], num = 1;
  const real = v => Number.isInteger(v) ? v.toFixed(1) : String(v);
  const envia = anima => {
    relojes.forEach(clearTimeout); relojes = [];
    const a = parseFloat(f.elements['dis-a'].value), b = parseFloat(f.elements['dis-b'].value), op = f.elements['dis-op'].value, id = `req${num++}`;
    if (!Number.isFinite(a) || !Number.isFinite(b)) { $('dis-txt').textContent = 'Escribe dos números para enviar la operación.'; return; }
    const mal = op === 'div' && b === 0;
    const res = {sum: a + b, sub: a - b, mult: a * b, div: a / b}[op];
    $('dis-pet').textContent = `{"id": "${id}", "operation": "${op}",\n "args": {"op1": ${real(a)}, "op2": ${real(b)}}}`;
    const respuesta = mal ? `{"id": "${id}", "status": false,\n "error": "DivisionByZero"}` : `{"id": "${id}", "status": true,\n "result": ${real(res)}}`;
    const paso = k => {
      nodos.forEach((x, i) => x.classList.toggle('va', i === orden[k]));
      $('dis-txt').textContent = dice[k];
      if (k >= 4) $('dis-res').textContent = respuesta;
    };
    if (!anima) { paso(6); return; }
    $('dis-res').textContent = 'Esperando…';
    orden.forEach((_, k) => relojes.push(setTimeout(() => paso(k), k * 650)));
  };
  f.addEventListener('submit', e => { e.preventDefault(); envia(true); });
  envia(false);
});

/* GAMS: problema de transporte (LAB2, ejemplo 1) */
intenta(() => {
  const OF = [103, 197], DE = [71, 133, 96], C = [[9, 16, 28], [14, 29, 19]], MIN = 5336;
  const Y = [[85, 215], [45, 150, 255]], svg = $('gam-red'), NS = 'http://www.w3.org/2000/svg';
  const pon = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; };
  const lin = [], rot = [];
  OF.forEach((_, i) => DE.forEach((_, j) => lin.push(pon('line', {x1: 74, y1: Y[0][i], x2: 346, y2: Y[1][j], class: 'l' + i}))));
  OF.forEach((_, i) => DE.forEach((_, j) => rot.push(pon('text', {x: 74 + 272 * .72, y: Y[0][i] + (Y[1][j] - Y[0][i]) * .72 + 5, class: 'n'}))));
  OF.forEach((o, i) => { pon('circle', {cx: 50, cy: Y[0][i], r: 34, class: 'o' + i}); pon('text', {x: 50, y: Y[0][i] - 2, class: 'on'}, 'S' + (i + 1)); pon('text', {x: 50, y: Y[0][i] + 16, class: 'on s'}, o); });
  DE.forEach((d, j) => { pon('circle', {cx: 372, cy: Y[1][j], r: 34, class: 'd'}); pon('text', {x: 372, y: Y[1][j] - 2, class: 'on'}, 'D' + (j + 1)); pon('text', {x: 372, y: Y[1][j] + 16, class: 'on s'}, d); });
  const A = $('gam-a'), Bx = $('gam-b');
  const pinta = () => {
    const a = +A.value, b = +Bx.value, x = [[a, b, OF[0] - a - b]];
    x.push(DE.map((d, j) => d - x[0][j]));
    const z = x.reduce((s, f, i) => s + f.reduce((t, v, j) => t + v * C[i][j], 0), 0);
    x.flat().forEach((v, k) => { lin[k].setAttribute('stroke-width', v / 5); rot[k].textContent = v || ''; });
    $('gam-av').textContent = a; $('gam-bv').textContent = b;
    $('gam-z').textContent = z;
    $('gam-txt').textContent = z === MIN ? 'Es el mínimo: no hay reparto más barato.' : `Son ${z - MIN} más que el mínimo.`;
  };
  // S1 reparte justo 103 y a D3 no le caben más de 96
  const ajusta = (fijo, otro) => { const f = +fijo.value; otro.value = Math.min(+otro.value, OF[0] - f); if (f + +otro.value < OF[0] - DE[2]) otro.value = OF[0] - DE[2] - f; pinta(); };
  A.addEventListener('input', () => ajusta(A, Bx));
  Bx.addEventListener('input', () => ajusta(Bx, A));
  $('gam-opt').addEventListener('click', () => { A.value = 0; Bx.value = 103; pinta(); });
  pinta();
});

/* Recorrido en profundidad de un grafo (grafosc.cpp) */
intenta(() => {
  const P = [[14, 20], [42, 12], [76, 18], [26, 52], [56, 44], [88, 54], [14, 84], [46, 82], [78, 88]];
  const AR = [[0, 1], [0, 3], [1, 2], [1, 4], [3, 4], [3, 6], [4, 7], [2, 5], [5, 8], [7, 8], [6, 7]];
  const G = P.map(() => []); AR.forEach(([x, y]) => { G[x].push(y); G[y].push(x); });
  const caja = $('dfs-red'), svg = caja.querySelector('svg');
  const lin = AR.map(([a, b]) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); [['x1', P[a][0]], ['y1', P[a][1]], ['x2', P[b][0]], ['y2', P[b][1]]].forEach(([k, v]) => l.setAttribute(k, v + '%')); svg.appendChild(l); return l; });
  let relojes = [];
  const dfs = u0 => { const vis = P.map(() => false), L = []; const rec = (u, de) => { if (!vis[u]) { vis[u] = true; L.push([u, de]); for (const v of G[u]) rec(v, u); } }; rec(u0, -1); return L; };
  const pinta = (L, k) => {
    bot.forEach((b, i) => { const p = L.findIndex(([u]) => u === i), ya = p >= 0 && p < k; b.classList.toggle('ya', ya); b.firstChild.textContent = i; b.lastChild.textContent = ya ? `${p + 1}.º` : ''; });
    lin.forEach((l, i) => l.classList.toggle('ya', L.slice(0, k).some(([u, de]) => de >= 0 && AR[i].includes(u) && AR[i].includes(de))));
    $('dfs-txt').textContent = 'Orden de visita: ' + L.slice(0, k).map(([u]) => u).join(' ');
  };
  const corre = u => { relojes.forEach(clearTimeout); const L = dfs(u); relojes = [...Array(L.length + 1).keys()].map(k => setTimeout(() => pinta(L, k), k * 380)); };
  const bot = P.map(([x, y], i) => {
    const b = nuevo('button', {type: 'button'}, caja);
    b.style.left = x + '%'; b.style.top = y + '%';
    nuevo('span', {}, b); nuevo('small', {}, b);
    b.setAttribute('aria-label', `Empezar el recorrido en el vértice ${i}`);
    b.addEventListener('click', () => corre(i));
    return b;
  });
  const L0 = dfs(0); pinta(L0, L0.length);
});

/* Calendario de Adviento: las 24 actividades del repositorio */
intenta(() => {
  const D = [['Nutrición', 'Empieza el día con color'], ['Movimiento', 'Paseo consciente'], ['Hidratación', 'Haz una pausa para beber agua'], ['Bienestar', 'Cinco minutos para respirar'], ['Nutrición', 'Incluye algo verde'], ['Descanso', 'Prepara tu noche'], ['Movimiento', 'Pausa activa'], ['Nutrición', 'Prueba una legumbre'], ['Bienestar', 'Un momento sin pantallas'], ['Movimiento', 'Muévete a tu manera'], ['Nutrición', 'Cocina algo sencillo'], ['Descanso', 'Cuida tu horario'], ['Bienestar', 'Agradece algo pequeño'], ['Nutrición', 'Come con atención'], ['Movimiento', 'Entrena el equilibrio'], ['Hidratación', 'Elige tu bebida habitual'], ['Nutrición', 'Añade frutos secos'], ['Bienestar', 'Conecta con alguien'], ['Movimiento', 'Estira con suavidad'], ['Nutrición', 'Dale protagonismo a la fruta'], ['Descanso', 'Crea un rincón tranquilo'], ['Bienestar', 'Regálate un descanso real'], ['Nutrición', 'Disfruta sin culpa'], ['Navidad', 'Tu compromiso amable']];
  const T = {'Nutrición': '#86dba0', 'Movimiento': '#ffc21f', 'Bienestar': '#ff9d8a', 'Descanso': '#b9a7f5', 'Hidratación': '#6cc9f7', 'Navidad': '#ffffff'};
  const caja = $('adv-puertas'), clave = $('adv-clave');
  let filtro = '';
  const abre = i => {
    [...caja.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('adv-tit').textContent = D[i][1]; $('adv-cat').textContent = `Día ${i + 1}, ${D[i][0].toLowerCase()}`;
  };
  D.forEach(([c, t], i) => {
    const b = nuevo('button', {type: 'button', textContent: i + 1}, caja);
    b.style.setProperty('--c', T[c]); b.setAttribute('aria-label', `Día ${i + 1}, ${c}: ${t}`);
    b.addEventListener('click', () => abre(i));
  });
  Object.keys(T).forEach(c => {
    const b = nuevo('button', {type: 'button', textContent: `${c} ${D.filter(d => d[0] === c).length}`}, clave);
    b.style.setProperty('--c', T[c]); b.setAttribute('aria-pressed', false);
    b.addEventListener('click', () => {
      filtro = filtro === c ? '' : c;
      marca(clave, filtro ? b : null);
      [...caja.children].forEach((p, k) => p.classList.toggle('no', !!filtro && D[k][0] !== filtro));
    });
  });
  abre(3);
});
