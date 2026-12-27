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

/* Traductor de Fortran a C: léxico, estructura y traducción de una parte del lenguaje */
intenta(() => {
  const EJ = {
    bucle: "PROGRAM suma;\nINTEGER, PARAMETER :: n = 5, bits = b'101';\nINTEGER :: i = 0, total = 0;\nDO WHILE (i < n .AND. total >= 0)\n    total = total + i;\n    i = i + 1;\nENDDO\nEND PROGRAM suma",
    cond: "PROGRAM notas;\nREAL :: nota = 7.5, media;\nINTEGER :: apto;\nIF (.NOT. (nota >= 5.0)) THEN\n    apto = 0;\nELSE\n    apto = 1;\n    media = (nota + 10.0) / 2.0;\nENDIF\nEND PROGRAM notas",
    mal: "PROGRAM prueba;\nINTEGER :: a = b'102';\nINTEGER :: 2x = 1;\na = a + 1\nEND PROGRAM otra"
  };
  const TIPO = {INTEGER: 'int', REAL: 'float', CHARACTER: 'char'};
  const OP = {'.AND.': '&&', '.OR.': '||', '.NOT.': '!', '/=': '!='};
  const LEX = /\s+|[bozBOZ]'[^']*'|'(?:[^']|'')*'|"(?:[^"]|"")*"|\.[A-Za-z]+\.|\d+(?:\.\d+)?(?:[eE][-+]?\d+)?(?!\w)|\d\w*|[A-Za-z]\w*|==|\/=|<=|>=|[-+*\/()<>,=]|./gy;
  const traduce = texto => {
    const err = [], def = [], out = [], pila = [];
    let nombre = '', cerrado = false, n = 0;
    const mal = m => { err.push(`Línea ${n}: ${m}.`); };
    const exp = s => (s.trim().match(LEX) || []).map(t => {
      if (/^[boz]'/i.test(t)) {
        const b = t[0].toLowerCase(), d = t.slice(2, -1), ok = {b: /^[01]+$/, o: /^[0-7]+$/, z: /^[\da-f]+$/i}[b].test(d);
        if (!ok) mal(`constante ${{b: 'binaria', o: 'octal', z: 'hexadecimal'}[b]} no válida, ${t}`);
        return {b: '0b', o: '0', z: '0x'}[b] + d;
      }
      if (/^['"]/.test(t) && t.length > 1) return '"' + t.slice(1, -1).split(t[0] + t[0]).join(t[0]).replace(/["\\]/g, '\\$&') + '"';
      if (/^\./.test(t) && t.length > 1) { const o = OP[t.toUpperCase()]; if (!o) mal(`operador desconocido, ${t}`); return o || t; }
      if (/^\d+[A-Za-z_]/.test(t) && !/^\d+[eE]\d+$/.test(t)) mal(`identificador no válido, ${t}`);
      else if (!/^(\s+|[\w.]+(?:[-+]\d+)?|[-+*\/()<>,=]|==|\/=|<=|>=)$/.test(t)) mal(`carácter no reconocido, ${t}`);
      return OP[t] || t;
    }).join('').replace(/!\s+/g, '!');
    const trozos = s => { const r = ['']; let p = 0, q = ''; for (const c of s) { if (q) { if (c === q) q = ''; } else if (c === "'" || c === '"') q = c; else if (c === '(') p++; else if (c === ')') p--; if (c === ',' && !p && !q) r.push(''); else r[r.length - 1] += c; } return r; };
    const pon = s => out.push('    '.repeat(pila.length + 1) + s);
    const cierra = (que, dice) => { if (pila.length && pila[pila.length - 1].t === que) { pila.pop(); pon('}'); } else mal(`${dice} sin su apertura`); };
    texto.split('\n').forEach(l => {
      n++;
      const s = l.replace(/("[^"]*"|'[^']*')|!.*/g, '$1').trim();
      if (!s) return;
      const fin = s.endsWith(';'), u = s.replace(/;$/, '').trim();
      const pide = () => { if (!fin) mal('falta el punto y coma'); };
      let m;
      if ((m = u.match(/^PROGRAM\s+(\w+)$/i))) { nombre = m[1]; pide(); }
      else if ((m = u.match(/^END\s+PROGRAM\s+(\w+)$/i))) { cerrado = true; if (m[1] !== nombre) mal(`el programa se llama ${nombre || '(sin nombre)'} y se cierra como ${m[1]}`); }
      else if ((m = u.match(/^(INTEGER|REAL|CHARACTER)\s*(?:\(\s*(\d+)\s*\))?\s*(,\s*PARAMETER)?\s*::\s*(.+)$/i))) {
        const v = trozos(m[4]).map(x => { const i = x.indexOf('='), id = exp(i < 0 ? x : x.slice(0, i)).trim(); return [id, i < 0 ? '' : exp(x.slice(i + 1))]; });
        if (m[3]) v.forEach(([id, x]) => x ? def.push(`#define ${id} ${x}`) : mal(`la constante ${id} no tiene valor`));
        else pon(`${TIPO[m[1].toUpperCase()]} ${v.map(([id, x]) => id + (m[2] ? `[${m[2]}]` : '') + (x ? ' = ' + x : '')).join(', ')};`);
        pide();
      }
      else if ((m = u.match(/^IF\s*\((.*)\)\s*THEN$/i))) { pon(`if (${exp(m[1])}) {`); pila.push({t: 'IF', n}); }
      else if (/^ELSE$/i.test(u)) { if (pila.length && pila[pila.length - 1].t === 'IF') { const p = pila.pop(); pon('} else {'); pila.push(p); } else mal('ELSE sin su IF'); }
      else if (/^ENDIF$/i.test(u)) cierra('IF', 'ENDIF');
      else if ((m = u.match(/^DO\s+WHILE\s*\((.*)\)$/i))) { pon(`while (${exp(m[1])}) {`); pila.push({t: 'DO', n}); }
      else if ((m = u.match(/^DO\s+([A-Za-z]\w*)\s*=\s*([^,]+),([^,]+),([^,]+)$/i))) { const [a, b, c] = [m[2], m[3], m[4]].map(x => exp(x)); pon(`for (${m[1]} = ${a}; ${m[1]} != ${b}; ${m[1]} = ${m[1]} + ${c}) {`); pila.push({t: 'DO', n}); }
      else if (/^ENDDO$/i.test(u)) cierra('DO', 'ENDDO');
      else if ((m = u.match(/^([A-Za-z]\w*)\s*=\s*([^=].*)$/))) { pon(`${m[1]} = ${exp(m[2])};`); pide(); }
      else mal('esta demostración no reconoce la sentencia');
    });
    pila.forEach(p => { n = p.n; mal(`${p.t === 'IF' ? 'IF sin ENDIF' : 'DO sin ENDDO'}`); });
    if (!cerrado) mal('falta END PROGRAM');
    return err.length ? {err} : {c: [...def, ...(def.length ? [''] : []), 'void main(void) {', ...out, '}'].join('\n')};
  };
  const ent = $('for-ent'), sal = $('for-sal'), ver = () => {
    const r = traduce(ent.value);
    sal.classList.toggle('mal', !!r.err);
    $('for-tit').textContent = r.err ? (r.err.length === 1 ? '1 error' : `${r.err.length} errores`) : 'C';
    sal.textContent = r.err ? r.err.join('\n') : r.c;
  };
  ent.addEventListener('input', () => { marca($('for-ej'), null); ver(); });
  $('for-ej').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { marca($('for-ej'), b); ent.value = EJ[b.value]; ver(); } });
  ent.value = EJ.bucle; ver();
});

/* OpenKitchen: comprobar una receta y ejecutarla en el vaso */
intenta(() => {
  const ent = $('okl-ent'), vaso = $('okl-vaso'), lista = $('okl-pasos'), aspas = $('okl-aspas');
  const COLOR = {harina: '#ecd6a4', huevos: '#ffc53d', leche: '#f4f1e6', azucar: '#f6cfdc', chocolate: '#7a4a2e', agua: '#8fd0f2', aceite: '#d8c83f', tomate: '#e2553d', calabaza: '#f28c28'};
  const OTROS = ['#86dba0', '#b9a7f5', '#ff9d8a', '#6cc9f7'];
  const GR = {g: 1, kg: 1000, ml: 1, l: 1000, ud: 50}, SEG = {s: 1, min: 60, h: 3600};
  const num = s => parseFloat(s.replace(',', '.'));
  const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const lee = texto => {
    const pasos = [], err = []; let lleno = false;
    texto.split('\n').forEach((l, i) => {
      const s = l.replace(/\/\/.*/, '').trim(); if (!s) return;
      const mal = m => err.push(`Línea ${i + 1}: ${m}.`), u = s.replace(/;$/, '').trim();
      if (!s.endsWith(';')) mal('falta el punto y coma');
      let m;
      const T = '(\\d+(?:,\\d+)?)\\s*(s|min|h)', tiempo = (v, k) => { if (!(num(v) > 0)) mal('la duración debe ser positiva'); return num(v) * SEG[k]; };
      const vel = v => { if (v < 1 || v > 10) mal('velocidad fuera de rango [1, 10]'); return +v; };
      const vacio = () => { if (!lleno) mal('el vaso está vacío'); };
      if ((m = u.match(/^añadir\s+(\d+(?:,\d+)?)\s*([a-zA-Z]+)\s+de\s+([a-zñáéíóúA-Z_][\wñáéíóú]*)$/))) {
        if (!GR[m[2]]) mal(`unidad desconocida, ${m[2]}`);
        lleno = true; pasos.push({op: 'añadir', que: m[3], g: num(m[1]) * (GR[m[2]] || 0), t: 0, txt: `Añadir ${m[1]} ${m[2]} de ${m[3]}`});
      } else if ((m = u.match(new RegExp(`^mezclar\\s+velocidad\\s+(\\d+)\\s+durante\\s+${T}$`)))) {
        vacio(); pasos.push({op: 'mezclar', v: vel(m[1]), t: tiempo(m[2], m[3]), txt: `Mezclar a velocidad ${m[1]}, ${m[2]} ${m[3]}`});
      } else if ((m = u.match(new RegExp(`^calentar\\s+(\\d+(?:,\\d+)?)\\s*[º°]C(?:\\s+velocidad\\s+(\\d+))?\\s+durante\\s+${T}$`)))) {
        vacio(); const g = num(m[1]); if (g < 30 || g > 250) mal('temperatura fuera de rango [30, 250] ºC');
        pasos.push({op: 'calentar', v: m[2] ? vel(m[2]) : 0, t: tiempo(m[3], m[4]), txt: `Calentar a ${m[1]} ºC, ${m[3]} ${m[4]}`});
      } else if ((m = u.match(new RegExp(`^esperar\\s+${T}$`)))) pasos.push({op: 'esperar', t: tiempo(m[1], m[2]), txt: `Esperar ${m[1]} ${m[2]}`});
      else mal('instrucción no reconocida');
    });
    if (!pasos.length && !err.length) err.push('La receta está vacía.');
    return {pasos, err};
  };
  const mezcla = cs => { const t = cs.reduce((s, c) => s + c.g, 0) || 1; return 'rgb(' + [1, 3, 5].map(p => Math.round(cs.reduce((s, c) => s + parseInt(c.color.slice(p, p + 2), 16) * c.g, 0) / t)) + ')'; };
  const hex = rgb => '#' + rgb.match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('');
  const dura = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${Math.round(s % 60)} s` : ''}`;
  let relojes = [];
  const estado = (r, k) => {
    let capas = [], otros = 0; const vistos = {};
    r.pasos.slice(0, k).forEach(p => {
      if (p.op === 'añadir') { const c = COLOR[llano(p.que)] || (vistos[p.que] = vistos[p.que] || OTROS[otros++ % 4]); capas.push({g: p.g, color: c}); }
      else if (p.v) capas = [{g: capas.reduce((s, c) => s + c.g, 0), color: hex(mezcla(capas))}];
    });
    const total = r.pasos.reduce((s, p) => s + (p.g || 0), 0), tope = Math.max(total * 1.15, 1);
    vaso.querySelectorAll('i').forEach(e => e.remove());
    capas.forEach(c => { const e = nuevo('i', {}, vaso); e.style.height = c.g / tope * 100 + '%'; e.style.background = c.color; });
    const ya = r.pasos[k - 1];
    aspas.classList.toggle('gira', !!(ya && ya.v && k < r.pasos.length + 1 && relojes.length));
    vaso.classList.toggle('calor', !!(ya && ya.op === 'calentar'));
    [...lista.children].forEach((li, i) => { li.classList.toggle('va', i === k - 1 && relojes.length > 0); li.classList.toggle('ya', i < k); });
    $('okl-txt').textContent = k >= r.pasos.length ? `Receta terminada en ${dura(r.pasos.reduce((s, p) => s + p.t, 0))} de robot.` : `Paso ${k} de ${r.pasos.length}.`;
  };
  const para = () => { relojes.forEach(clearTimeout); relojes = []; };
  const ver = anima => {
    para();
    const r = lee(ent.value), mal = r.err.length > 0;
    lista.textContent = ''; lista.classList.toggle('mal', mal);
    (mal ? r.err : r.pasos.map(p => p.txt)).forEach(t => nuevo('li', {textContent: t}, lista));
    if (mal) { vaso.querySelectorAll('i').forEach(e => e.remove()); aspas.classList.remove('gira'); vaso.classList.remove('calor'); $('okl-txt').textContent = 'El robot no empieza hasta que la receta es correcta.'; return; }
    if (!anima) { estado(r, r.pasos.length); return; }
    relojes = r.pasos.map((_, k) => setTimeout(() => estado(r, k + 1), k * 900));
    relojes.push(setTimeout(() => { para(); estado(r, r.pasos.length); }, r.pasos.length * 900));
  };
  const EJ = {
    bien: 'añadir 200 g de harina;\nañadir 3 ud de huevos;\nañadir 150 ml de leche;\nmezclar velocidad 4 durante 2 min;\ncalentar 90 ºC velocidad 1 durante 5 min;\nesperar 1 min;',
    mal: 'calentar 90 ºC durante 5 min;\nañadir 200 g de harina;\nmezclar velocidad 14 durante 2 min;\ncalentar 400 ºC durante 3 min;\nesperar 1 min'
  };
  ent.addEventListener('input', () => ver(false));
  $('okl-ctl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.value !== 'cocina') ent.value = EJ[b.value]; ver(b.value !== 'mal'); });
  ent.value = EJ.bien; ver(false);
});

/* Minería de datos: data/processed del repositorio, año 2017 */
intenta(() => {
  const D = 'Alabama,27.6,18.0,10|Alaska,40.6,10.2,3|Arizona,7.5,17.0,8|Arkansas,25.5,18.1,11|California,10.9,15.1,106|Colorado,13.7,11.5,30|Connecticut,21.2,10.1,88|Delaware,38.9,12.1,39|Florida,18.5,15.5,21|Georgia,17.9,16.9,6|Hawaii,4.5,10.3,79|Idaho,8.5,14.5,2|Illinois,37.9,13.5,65|Indiana,20.8,14.6,12|Iowa,18.0,12.0,24|Kansas,18.5,12.8,4|Kentucky,21.4,18.3,7|Louisiana,39.9,19.6,13|Maine,14.4,12.9,11|Maryland,25.0,9.7,64|Massachusetts,25.0,11.1,101|Michigan,12.7,15.6,21|Minnesota,13.0,10.5,41|Mississippi,32.1,21.5,2|Missouri,26.6,14.6,2|Montana,14.3,14.4,4|Nebraska,21.9,12.0,22|Nevada,13.7,14.2,21|New Hampshire,14.8,8.1,9|New Jersey,14.3,10.7,75|New Mexico,20.3,20.6,10|New York,9.8,15.1,74|North Carolina,19.6,16.1,30|North Dakota,17.2,11.0,10|Ohio,21.7,14.9,16|Oklahoma,20.5,16.2,9|Oregon,11.5,15.4,35|Pennsylvania,15.9,13.1,37|Rhode Island,17.5,13.4,52|South Carolina,32.4,16.6,12|South Dakota,21.7,13.9,5|Tennessee,26.3,16.7,22|Texas,9.3,16.0,18|Utah,6.8,11.0,13|Vermont,10.7,11.4,6|Virginia,16.4,11.2,13|Washington,11.0,12.2,43|West Virginia,20.3,17.8,18|Wisconsin,22.9,12.3,23|Wyoming,15.2,11.1,8'.split('|').map(l => { const [e, i, p, l2] = l.split(','); return {e, i: +i, pob: +p, ley: +l2}; });
  const EJE = {pob: {t: 'Tasa de pobreza (%)', max: 25, paso: 5, u: v => `${coma(v)} % de pobreza`}, ley: {t: 'Leyes de control de armas vigentes', max: 120, paso: 20, u: v => `${v} leyes vigentes`}};
  const coma = v => String(v).replace('.', ',');
  const svg = $('min-red'), sel = $('min-est'), NS = 'http://www.w3.org/2000/svg';
  let eje = 'pob', act = D.findIndex(d => d.e === 'Louisiana'), pts = [];
  D.forEach((d, i) => nuevo('option', {value: i, textContent: d.e}, sel));
  const pon = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt !== undefined) e.textContent = txt; svg.appendChild(e); return e; };
  const elige = i => {
    act = i; sel.value = i;
    pts.forEach((p, k) => { p.c.classList.toggle('va', k === i); p.c.setAttribute('r', k === i ? 8 : 5); });
    svg.appendChild(pts[i].c);
    $('min-tit').textContent = `${D[i].e}: ${coma(D[i].i)}`;
    $('min-txt').textContent = `incidentes por cada 100 000 habitantes en 2017, con ${EJE[eje].u(D[i][eje])}`;
  };
  const dibuja = () => {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
    svg.textContent = ''; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const X0 = 36, X1 = W - 12, Y0 = H - 46, Y1 = 14, E = EJE[eje], x = v => X0 + (X1 - X0) * v / E.max, y = v => Y0 - (Y0 - Y1) * v / 45;
    for (let v = 0; v <= 40; v += 10) { pon('line', {x1: X0, x2: X1, y1: y(v), y2: y(v)}); pon('text', {x: X0 - 8, y: y(v) + 5, 'text-anchor': 'end'}, v); }
    for (let v = 0; v <= E.max; v += E.paso) pon('text', {x: x(v), y: Y0 + 20, 'text-anchor': 'middle'}, v);
    pon('text', {x: X0, y: H - 4, class: 'eje'}, E.t);
    pts = D.map(d => ({x: x(d[eje]), y: y(d.i), c: pon('circle', {cx: x(d[eje]), cy: y(d.i), r: 5})}));
    elige(act);
  };
  const cerca = e => { const r = svg.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; let b = -1, m = 42 ** 2; pts.forEach((p, i) => { const q = (p.x - px) ** 2 + (p.y - py) ** 2; if (q < m) { m = q; b = i; } }); if (b >= 0 && b !== act) elige(b); };
  svg.addEventListener('pointermove', cerca); svg.addEventListener('pointerdown', cerca);
  sel.addEventListener('change', () => elige(+sel.value));
  $('min-eje').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { marca($('min-eje'), b); eje = b.value; dibuja(); } });
  const tb = $('min-tabla');
  D.forEach(d => { const tr = nuevo('tr', {}, tb); [d.e, coma(d.i), coma(d.pob), d.ley].forEach(v => nuevo('td', {textContent: v}, tr)); });
  const ro = new ResizeObserver(dibuja); ro.observe(svg);
  dibuja();
});

/* Pilgrimfy: buscar negocios cercanos, con el permiso, el tipo y las ofertas que pedía el diseño */
intenta(() => {
  const PUEBLOS = [['Sarria', 42.7800, -7.4143, 0], ['Barbadelo', 42.7667, -7.4500], ['Ferreiros', 42.7832, -7.5330], ['Portomarín', 42.8078, -7.6156, 22.2], ['Gonzar', 42.8254, -7.6961], ['Ligonde', 42.8578, -7.7789], ['Palas de Rei', 42.8736, -7.8694, 47], ['Melide', 42.9142, -8.0161], ['Arzúa', 42.9280, -8.1607, 75.5], ['O Pedrouzo', 42.9044, -8.3625, 94.8], ['Lavacolla', 42.8998, -8.4467], ['Monte do Gozo', 42.8893, -8.4937], ['Santiago', 42.8805, -8.5457, 114.2]];
  // Nombre, tipo, kilómetro, separación del camino en km, valoración y oferta
  const NEGOCIOS = [['Bota Feliz', 'A', 1.2, -.8, 4.6, 'desayuno incluido'], ['Caldo Veloz', 'R', 5, .9, 4.1], ['Ampolla Cero', 'F', 8, 1.3, 4.8], ['Pan con Prisa', 'R', 12.5, -.7, 4.3, 'bocadillo a mitad de precio'], ['Litera Alta', 'A', 21.4, -.8, 3.9], ['Tirita Amiga', 'F', 24.2, -.8, 4.7, 'segunda venda gratis'], ['Cuesta Arriba', 'R', 26, .9, 4.4], ['Mochila Vacía', 'A', 33, -1.2, 4.2, 'lavadora gratis'], ['Tortilla Infinita', 'R', 38.6, -1, 4.9], ['Pie Contento', 'F', 45.6, -.7, 4.5, '10 % en plantillas'], ['Siesta Larga', 'A', 48.6, -.9, 4.6], ['La Segunda Cena', 'R', 51.6, 1, 4, 'postre de regalo'], ['Pulpo Tranquilo', 'R', 60.8, -.9, 4.8, 'ración para dos'], ['Rodilla Nueva', 'F', 63.4, -.9, 4.3], ['Ronquido Suave', 'A', 74.4, -.8, 3.8, 'tapones para los oídos'], ['Queso Valiente', 'R', 78, -1, 4.7], ['Gasa Fina', 'F', 85, 1.1, 4.2], ['Sueño Reparado', 'A', 94, -.7, 4.5, 'cena incluida'], ['Postre Merecido', 'R', 97, -1, 4.6], ['Última Colina', 'A', 108.4, -1, 4.4], ['Meta Sana', 'F', 112.2, -.9, 4.1, 'masaje de pies'], ['Cena de Llegada', 'R', 114.1, -.9, 4.9]];
  const TIPO = {A: 'Albergue', R: 'Restaurante', F: 'Farmacia'}, FIN = 114.2, RADIO = 4, PX = 18;
  const KX = 81.5, KY = 111.2, LA0 = 42.85, LO0 = -8, plano = (la, lo) => [(lo - LO0) * KX, (LA0 - la) * KY];

  // Curva suave que pasa por los pueblos, con el kilómetro de cada punto
  const V = PUEBLOS.map(p => plano(p[1], p[2])), linea = [], marca0 = [];
  V.forEach((p1, i) => {
    marca0.push(linea.length);
    if (i === V.length - 1) return linea.push([...p1]);
    const p0 = V[i - 1] || p1, p2 = V[i + 1], p3 = V[i + 2] || p2;
    for (let k = 0; k < 14; k++) { const t = k / 14; linea.push([0, 1].map(c => .5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t * t + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t ** 3))); }
  });
  const ETAPAS = PUEBLOS.map((p, i) => ({n: p[0], km: p[3], i: marca0[i]})).filter(p => p.km !== undefined), km = [0];
  ETAPAS.slice(1).forEach((b, e) => {
    const a = ETAPAS[e], ac = [0];
    for (let k = a.i + 1; k <= b.i; k++) ac.push(ac.at(-1) + Math.hypot(linea[k][0] - linea[k - 1][0], linea[k][1] - linea[k - 1][1]));
    ac.slice(1).forEach(d => km.push(a.km + (b.km - a.km) * d / ac.at(-1)));
  });
  const punto = q => { let k = km.findIndex(v => v >= q); k = Math.max(1, k < 0 ? km.length - 1 : k); const t = (q - km[k - 1]) / (km[k] - km[k - 1]), [a, b] = [linea[k - 1], linea[k]]; return {x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, k, ang: Math.atan2(b[1] - a[1], b[0] - a[0])}; };
  const sitio = NEGOCIOS.map(n => { const p = punto(n[2]); return {n: n[0], t: n[1], nota: n[4], oferta: n[5], x: p.x - Math.sin(p.ang) * n[3], y: p.y + Math.cos(p.ang) * n[3]}; });
  const aGrados = p => [LA0 - p.y / KY, LO0 + p.x / KX].map(g => g * Math.PI / 180);
  const distancia = (p, q) => { const [a, b] = aGrados(p), [c, d] = aGrados(q), h = Math.sin((c - a) / 2) ** 2 + Math.cos(a) * Math.cos(c) * Math.sin((d - b) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };

  const svg = $('pil-mapa'), pon = (t, a, padre = svg, txt) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; padre.appendChild(e); return e; };
  const radar = pon('circle', {class: 'radar', r: RADIO * PX}), g = pon('g', {}), aPx = L => L.map(p => (p[0] * PX).toFixed(1) + ',' + (p[1] * PX).toFixed(1)).join(' ');
  pon('polyline', {class: 'senda', points: aPx(linea)}, g);
  const andado = pon('polyline', {class: 'andado'}, g);
  PUEBLOS.forEach((p, i) => { const [x, y] = V[i]; pon('circle', {class: 'pueblo', cx: x * PX, cy: y * PX, r: p[3] === undefined ? 4 : 6}, g); pon('text', {x: x * PX, y: y * PX - 20, class: p[3] === undefined ? 'aldea' : ''}, g, p[0]); });
  const chinchetas = sitio.map(s => { const e = pon('g', {class: 'neg', transform: `translate(${s.x * PX} ${s.y * PX})`}, g); pon('circle', {r: 11}, e); pon('text', {y: 5}, e, s.t); return e; });
  const yo = pon('g', {class: 'yo'}); pon('circle', {r: 13}, yo); const flecha = pon('path', {d: 'M-6 0H5M0 -5L5 0L0 5'}, yo);

  const pos = $('pil-km'), permiso = $('pil-permiso'), ofertas = $('pil-ofertas'), tipos = $('pil-tipos'), lista = $('pil-lista'), anda = $('pil-anda');
  const n1 = v => v.toFixed(1).replace('.', ',');
  let tipo = '', reloj;
  const pinta = () => {
    const q = +pos.value, p = punto(q), w = svg.clientWidth || 600, h = svg.clientHeight || 280;
    const e = Math.max(1, ETAPAS.findIndex((s, i) => i && q < s.km + (i === ETAPAS.length - 1 ? 1 : 0))), de = ETAPAS[e - 1], a = ETAPAS[e], quedan = Math.round(a.km - q);
    g.setAttribute('transform', `translate(${w / 2 - p.x * PX} ${h / 2 - p.y * PX})`);
    yo.setAttribute('transform', `translate(${w / 2} ${h / 2})`); flecha.setAttribute('transform', `rotate(${p.ang * 180 / Math.PI})`);
    radar.setAttribute('cx', w / 2); radar.setAttribute('cy', h / 2); radar.style.display = permiso.checked ? '' : 'none';
    andado.setAttribute('points', aPx([...linea.slice(0, p.k), [p.x, p.y]]));
    $('pil-etapa').textContent = q >= FIN - .3 ? 'Has llegado a Santiago' : `Etapa ${e}: de ${de.n} a ${a.n}`;
    $('pil-dist').textContent = `Kilómetro ${Math.round(q)} de 114` + (q >= FIN - .3 ? '' : quedan ? `, faltan ${quedan} para acabar la etapa` : ', a un paso de acabar la etapa');
    const cerca = permiso.checked ? sitio.map((s, i) => ({...s, i, d: distancia(p, s)})).filter(s => s.d <= RADIO && (!tipo || s.t === tipo)).sort((x, y) => x.d - y.d) : [];
    chinchetas.forEach((c, i) => { c.classList.toggle('va', cerca.some(s => s.i === i)); c.style.display = tipo && sitio[i].t !== tipo ? 'none' : ''; });
    lista.replaceChildren();
    cerca.slice(0, 3).forEach(s => {
      const li = nuevo('li', {}, lista); nuevo('b', {textContent: `${TIPO[s.t]} ${s.n}`}, li); nuevo('span', {textContent: `a ${n1(s.d)} km, valoración ${n1(s.nota)} de 5`}, li);
      if (ofertas.checked && s.oferta) nuevo('em', {textContent: `Oferta: ${s.oferta}`}, li);
    });
    if (!cerca.length) nuevo('li', {textContent: permiso.checked ? `No hay nada a menos de ${RADIO} km. Sigue andando.` : 'Sin tu permiso, la ubicación no se usa y no se busca nada.'}, lista);
  };
  const para = () => { clearInterval(reloj); reloj = 0; anda.textContent = 'Caminar'; };
  anda.addEventListener('click', () => {
    if (reloj) return para();
    if (+pos.value >= FIN - .3) pos.value = 0;
    anda.textContent = 'Parar';
    reloj = setInterval(() => { pos.value = +pos.value + .2; pinta(); if (+pos.value >= FIN - .3) para(); }, 50);
  });
  pos.addEventListener('input', () => { para(); pinta(); });
  [permiso, ofertas].forEach(c => c.addEventListener('change', pinta));
  tipos.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { tipo = b.value; marca(tipos, b); pinta(); } });
  new ResizeObserver(pinta).observe(svg);
  pinta();
});

/* Ingeniería del Negocio: el proceso BPMN de rescate de fauna, recorrido por una ficha */
intenta(() => {
  // Tipo (t tarea, x o y rombos, i inicio, f fin), texto, posición tumbado, posición de pie, duración, quién y qué hace
  const N = {
    ini: ['i', 'Aviso', 56, 56, 49, 66, 150],
    reg: ['t', 'Registrar|aviso', 146, 56, 49, 126, 500, 'Coordinador', 'registra el aviso'],
    val: ['t', 'Valorar al|animal', 146, 212, 181, 126, 500, 'Veterinario', 'valora al animal'],
    x1: ['x', '¿Se puede|recuperar?', 248, 212, 181, 198, 200],
    y1: ['y', '', 322, 212, 181, 262, 150],
    o1: ['o', '', 386, 212, 181, 310, 150],
    ope: ['t', 'Operar', 484, 164, 139, 372, 900, 'Veterinario', 'opera al animal'],
    ped: ['t', 'Pedir|material', 484, 260, 223, 372, 350, 'Servicio web', 'pide el material'],
    rec: ['t', 'Preparar|el recinto', 484, 372, 312, 372, 1800, 'Cuidador', 'prepara el recinto'],
    o2: ['o', '', 582, 212, 181, 434, 100],
    y2: ['y', '', 646, 212, 181, 482, 150],
    rev: ['t', 'Revisar|evolución', 744, 212, 181, 546, 500, 'Veterinario', 'revisa la evolución'],
    x2: ['x', '¿Apto para|la suelta?', 846, 212, 181, 618, 200],
    une: ['x', '', 846, 56, 49, 618, 100],
    sol: ['t', 'Soltar al|animal', 846, 372, 312, 618, 500, 'Cuidador', 'suelta al animal'],
    tra: ['t', 'Comunicar|el traslado', 944, 56, 49, 690, 400, 'Correo automático', 'avisa del traslado'],
    san: ['f', 'Santuario', 1038, 56, 49, 750, 0],
    sue: ['t', 'Comunicar|la suelta', 1152, 56, 49, 820, 400, 'Correo automático', 'avisa de la suelta'],
    lib: ['f', 'Liberado', 1243, 56, 49, 884, 0]
  };
  // d: recto; q: primero en vertical y luego en horizontal (de pie, al revés); p: lo contrario
  const FLECHAS = [['ini', 'reg', 'd'], ['reg', 'val', 'd'], ['val', 'x1', 'd'], ['x1', 'y1', 'd', 'Sí'], ['x1', 'une', 'q', 'No'], ['y1', 'o1', 'd'], ['y1', 'rec', 'q'], ['o1', 'ope', 'q'], ['o1', 'ped', 'q'], ['o1', 'o2', 'd'], ['ope', 'o2', 'p'], ['ped', 'o2', 'p'], ['o2', 'y2', 'd'], ['rec', 'y2', 'p'], ['y2', 'rev', 'd'], ['rev', 'x2', 'd'], ['x2', 'une', 'd', 'No'], ['x2', 'sol', 'd', 'Sí'], ['une', 'tra', 'd'], ['tra', 'san', 'd'], ['sol', 'sue', 'p'], ['sue', 'lib', 'd']];
  const ESPERA = {'ped o2': 'El pedido ya está hecho y espera a la cirugía.', 'o2 y2': 'El tratamiento ha terminado y espera al recinto.', 'rec y2': 'El recinto está listo y espera al tratamiento.'};
  const CASOS = {aguila: ['Águila real', 1, 1, 1, 1], erizo: ['Erizo común', 0, 0, 0, 0], lince: ['Lince ibérico', 1, 0, 0, 0], buho: ['Búho real', 1, 1, 0, 1], nutria: ['Nutria', 1, 0, 1, 1]};
  const PASO = 210, svg = $('neg-red'), caja = $('neg-casos'), dec = ['rec', 'cir', 'mat', 'apto'].map(k => $('neg-' + k));
  const pon = (t, a, padre = svg, txt) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; padre.appendChild(e); return e; };

  // Como un motor BPMN: cada rombo decide por dónde sale la ficha y las uniones esperan a todas las que llegan
  const plan = () => {
    const [rec, cir, mat, apto] = dec.map(c => c.checked), ini = {ini: 0}, fin = {}, via = {};
    const pasa = (a, b) => a === 'x1' ? (b === 'y1') === rec : a === 'x2' ? (b === 'sol') === apto : a === 'o1' ? {ope: cir, ped: mat, o2: !cir && !mat}[b] : true;
    for (const n of ['ini', 'reg', 'val', 'x1', 'y1', 'o1', 'ope', 'ped', 'rec', 'o2', 'y2', 'rev', 'x2', 'une', 'sol', 'tra', 'san', 'sue', 'lib']) {
      const llegan = Object.entries(via).filter(([k]) => k.endsWith(' ' + n));
      if (n !== 'ini') { if (!llegan.length) continue; ini[n] = Math.max(...llegan.map(([, v]) => v.fin)); }
      fin[n] = ini[n] + N[n][6];
      FLECHAS.filter(([a, b]) => a === n && pasa(a, b)).forEach(([a, b]) => { via[a + ' ' + b] = {ini: fin[n], fin: fin[n] + PASO}; });
    }
    return {ini, fin, via, total: Math.max(...Object.values(fin))};
  };

  let pie, nodos, lineas, fichas, P = plan(), T = P.total, cuadro, nombre = 'Águila real';
  const dibuja = () => {
    svg.replaceChildren(); nodos = {}; lineas = {};
    const W = pie ? 360 : 1290, H = pie ? 926 : 428, X = n => N[n][pie ? 4 : 2], Y = n => N[n][pie ? 5 : 3];
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.classList.toggle('pie', pie);
    const defs = pon('defs', {}), mk = pon('marker', {id: 'neg-punta', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 13, markerHeight: 13, markerUnits: 'userSpaceOnUse', orient: 'auto'}, defs);
    pon('path', {d: 'M0 0L10 5L0 10z', class: 'punta'}, mk);
    [['Coordinador', 0, 112], ['Veterinario', 112, 200], ['Cuidador', 312, 116]].forEach(([t, y, h], i) => {
      if (pie) { const [x, w] = [[0, 98], [98, 166], [264, 96]][i]; pon('rect', {x: x + 1, y: 1, width: w - 2, height: H - 2, rx: 8, class: 'calle'}); pon('text', {x: x + w / 2, y: 22, class: 'quien'}, svg, t); }
      else { pon('rect', {x: 1, y: y + 1, width: W - 2, height: h - 4, rx: 10, class: 'calle'}); pon('text', {x: 0, y: 0, transform: `translate(20 ${y + h / 2 - 1}) rotate(-90)`, class: 'quien'}, svg, t); }
    });
    const medio = n => { const t = N[n][0]; return t === 't' ? (pie ? [n === 'ope' || n === 'ped' ? 36 : 43, 23] : [54, 27]) : t === 'i' || t === 'f' ? [13, 13] : [19, 19]; };
    FLECHAS.forEach(([a, b, m, rot]) => {
      const [x1, y1, x2, y2] = [X(a), Y(a), X(b), Y(b)], primeroV = (m === 'q') !== pie, [mw, mh] = medio(b), [aw, ah] = medio(a), pts = [];
      if (m !== 'd') pts.push(primeroV ? [x1, y2] : [x2, y1]);
      const [sx, sy] = pts[0] || [x2, y2];
      pts.unshift(sy === y1 ? [x1 + Math.sign(sx - x1) * aw, y1] : [x1, y1 + Math.sign(sy - y1) * ah]);
      const [ux, uy] = m === 'd' ? [x1, y1] : pts[1];
      pts.push(uy === y2 ? [x2 - Math.sign(x2 - ux) * (mw + 2), y2] : [x2, y2 - Math.sign(y2 - uy) * (mh + 2)]);
      const d = 'M' + pts.map(p => p.join(' ')).join('L');
      pon('path', {d, class: 'flecha', 'marker-end': 'url(#neg-punta)'});
      const l = pon('path', {d, class: 'via'}), largo = l.getTotalLength();
      l.setAttribute('stroke-dasharray', largo); lineas[a + ' ' + b] = {l, largo};
      if (rot) { const v = pts[1][0] === x1, s = Math.sign(v ? pts[1][1] - y1 : pts[1][0] - x1); pon('text', {x: v ? x1 + 15 : x1 + s * 30, y: v ? y1 + s * 34 + 4 : y1 - 9, class: 'rot'}, svg, rot); }
    });
    for (const n in N) {
      const [t, txt] = N[n], e = pon('g', {class: 'nodo ' + t, transform: `translate(${X(n)} ${Y(n)})`}), [mw, mh] = medio(n);
      if (t === 't') pon('rect', {x: -mw, y: -mh, width: mw * 2, height: mh * 2, rx: 8}, e);
      else if (t === 'i' || t === 'f') pon('circle', {r: 13}, e);
      else pon('path', {d: 'M0 -19L19 0L0 19L-19 0z'}, e);
      if (t === 'y') pon('path', {d: 'M0 -8V8M-8 0H8', class: 'signo'}, e);
      if (t === 'o') pon('circle', {r: 7.5, class: 'signo'}, e);
      const L = txt ? txt.split('|') : [], alto = pie ? 15 : 17;
      const [tx, ty, lado] = t === 't' ? [0, 5 - (L.length - 1) * alto / 2] : t === 'i' ? (pie ? [0, -18] : [0, 32]) : t === 'f' ? (pie ? [0, 29] : [0, 32]) : n === 'x1' ? (pie ? [25, -9] : [0, 38]) : pie ? [0, 36] : [27, -8];
      L.forEach((s, i) => pon('text', {x: tx, y: ty + i * alto, class: tx ? 'izq' : ''}, e, s));
      nodos[n] = e;
    }
    fichas = [0, 1, 2].map(() => pon('circle', {r: pie ? 7 : 9, class: 'ficha'}));
  };

  const pinta = () => {
    const puntos = [], frases = [];
    for (const k in lineas) {
      const v = P.via[k], {l, largo} = lineas[k], f = v ? Math.min(1, Math.max(0, (T - v.ini) / PASO)) : 0;
      l.style.strokeDashoffset = largo * (1 - f); l.style.opacity = f ? 1 : 0;
      const llega = P.ini[k.split(' ')[1]];
      if (v && T >= v.ini && T < llega) { puntos.push(l.getPointAtLength(largo * f)); if (f === 1 && ESPERA[k]) frases.push(ESPERA[k]); }
    }
    for (const n in N) {
      const ya = n in P.ini && T >= P.ini[n], va = ya && T < P.fin[n];
      nodos[n].classList.toggle('va', va); nodos[n].classList.toggle('ya', ya && !va);
      if (va && N[n][7]) frases.unshift(`${N[n][7]}: ${N[n][8]}.`);
    }
    fichas.forEach((c, i) => { c.style.display = puntos[i] ? '' : 'none'; if (puntos[i]) { c.setAttribute('cx', puntos[i].x); c.setAttribute('cy', puntos[i].y); } });
    const acaba = T >= P.total, libre = 'lib' in P.fin;
    $('neg-tit').textContent = acaba ? `${nombre}: ${libre ? 'en libertad' : 'en un santuario'}` : `${nombre}: caso abierto`;
    if (acaba) $('neg-txt').textContent = libre ? 'El ciudadano que dio el aviso recibe el correo de la suelta.' : dec[0].checked ? 'No está apto para la suelta. El ciudadano recibe el correo del traslado.' : 'Es el camino más corto: no hay tratamiento y el ciudadano recibe el correo del traslado.';
    else if (frases.length) $('neg-txt').textContent = frases.join(' ');
  };
  const corre = () => {
    cancelAnimationFrame(cuadro); P = plan();
    dec.slice(1).forEach(c => { c.disabled = !dec[0].checked; });
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { T = P.total; return pinta(); }
    let t0; T = 0; pinta();
    const paso = t => { t0 ??= t; T = Math.min(P.total, t - t0); pinta(); if (T < P.total) cuadro = requestAnimationFrame(paso); };
    cuadro = requestAnimationFrame(paso);
  };
  caja.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    marca(caja, b); nombre = CASOS[b.value][0]; dec.forEach((c, i) => { c.checked = CASOS[b.value][i + 1]; }); corre();
  });
  dec.forEach(c => c.addEventListener('change', () => { marca(caja, null); nombre = 'Tu caso'; corre(); }));
  const mide = () => { const v = (svg.parentNode.clientWidth || 1100) < 860; if (v !== pie) { pie = v; dibuja(); pinta(); } };
  new ResizeObserver(mide).observe(svg.parentNode);
  mide();
});
