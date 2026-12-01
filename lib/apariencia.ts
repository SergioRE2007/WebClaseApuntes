/**
 * Apariencia elegida por cada persona (se guarda solo en su navegador).
 * De tres colores (fondo, texto y acento) se derivan todas las variables de Fumadocs,
 * corrigiendo el contraste. El resultado es un CSS que se inyecta en <head>, limitado
 * a pantalla para que la impresión siga saliendo en blanco.
 */
export type Modo = 'claro' | 'oscuro';
export interface Paleta {
  fondo: string;
  texto: string;
  acento: string;
}
export interface Tema extends Paleta {
  id: string;
  nombre: string;
}

export const TEMAS: Record<Modo, Tema[]> = {
  claro: [
    { id: 'original', nombre: 'Blanco', fondo: '#ffffff', texto: '#18181b', acento: '#2563eb' },
    { id: 'suave', nombre: 'Suave', fondo: '#f3f3f1', texto: '#2b2b2e', acento: '#2459c4' },
    { id: 'niebla', nombre: 'Niebla', fondo: '#e9eef3', texto: '#233040', acento: '#1f5fa8' },
    { id: 'papel', nombre: 'Papel', fondo: '#f7f1e3', texto: '#3a3226', acento: '#9a5313' },
    { id: 'sepia', nombre: 'Sepia', fondo: '#ecdfc6', texto: '#43362a', acento: '#8a3f1d' },
    { id: 'menta', nombre: 'Menta', fondo: '#e8f2ea', texto: '#20352a', acento: '#16724a' },
    { id: 'lavanda', nombre: 'Lavanda', fondo: '#efebf7', texto: '#30284a', acento: '#6a3fc0' },
    { id: 'rosa', nombre: 'Rosa', fondo: '#f8eaee', texto: '#432631', acento: '#b02a5b' },
  ],
  oscuro: [
    { id: 'original', nombre: 'Negro', fondo: '#0a0a0b', texto: '#ededef', acento: '#60a5fa' },
    { id: 'grafito', nombre: 'Grafito', fondo: '#1e1f22', texto: '#d6d7da', acento: '#7fb0f5' },
    { id: 'pizarra', nombre: 'Pizarra', fondo: '#242a35', texto: '#d5dbe5', acento: '#8cc0dc' },
    { id: 'noche', nombre: 'Noche', fondo: '#141b2d', texto: '#d3dcf0', acento: '#8aa9ff' },
    { id: 'bosque', nombre: 'Bosque', fondo: '#17221d', texto: '#d2e0d8', acento: '#6fcf97' },
    { id: 'ciruela', nombre: 'Ciruela', fondo: '#231c2f', texto: '#e0d8ec', acento: '#c4a1f7' },
    { id: 'cafe', nombre: 'Café', fondo: '#261f1a', texto: '#e6dbcf', acento: '#e8ad6b' },
    { id: 'vino', nombre: 'Vino', fondo: '#291a20', texto: '#ecd9df', acento: '#f48fb1' },
  ],
};

export const FUENTES = { normal: 'Normal', serif: 'Con serifa', legible: 'Muy legible' } as const;
export const ANCHOS = { estrecho: 'Estrecho', normal: 'Normal', ancho: 'Ancho' } as const;
export const ESQUINAS = { rectas: 'Rectas', normal: 'Normal', redondas: 'Redondas' } as const;
export const LETRA = { min: 85, max: 130, paso: 5 };

export interface Apariencia {
  /** Id de un tema, o 'propio'. Hay uno por modo: el botón sol/luna alterna entre los dos. */
  claro: string;
  oscuro: string;
  propios: Partial<Record<Modo, Paleta>>;
  letra: number;
  fuente: keyof typeof FUENTES;
  ancho: keyof typeof ANCHOS;
  esquinas: keyof typeof ESQUINAS;
}

export const POR_DEFECTO: Apariencia = {
  claro: 'original',
  oscuro: 'original',
  propios: {},
  letra: 100,
  fuente: 'normal',
  ancho: 'normal',
  esquinas: 'normal',
};

export const CLAVE = 'dam:apariencia';
export const EVENTO = 'dam:apariencia';
export const ID_ESTILO = 'dam-apariencia';

/* ---------- Color ---------- */
export const esHex = (s: unknown): s is string => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
const canales = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const aHex = (c: number[]) =>
  '#' + c.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('');
const mezclar = (a: string, b: string, t: number) => {
  const y = canales(b);
  return aHex(canales(a).map((x, i) => x + (y[i]! - x) * t));
};
function luminancia(h: string) {
  const [r, g, b] = canales(h).map((x) => {
    const c = x / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
export function contraste(a: string, b: string) {
  const [x, y] = [luminancia(a), luminancia(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** Acerca el color a negro (claro) o a blanco (oscuro) hasta que se lea sobre el fondo. */
function legible(color: string, fondo: string, minimo: number, oscuro: boolean) {
  let c = color;
  for (let i = 0; i <= 25; i++) {
    c = mezclar(color, oscuro ? '#ffffff' : '#000000', i / 25);
    if (contraste(c, fondo) >= minimo) break;
  }
  return c;
}
/** El fondo no puede salirse de su modo: el código y los avisos están pensados para claro u oscuro. */
function limitarFondo(fondo: string, oscuro: boolean) {
  let c = fondo;
  for (let i = 0; i <= 50; i++) {
    c = mezclar(fondo, oscuro ? '#000000' : '#ffffff', i / 50);
    const l = luminancia(c);
    if (oscuro ? l <= 0.03 : l >= 0.68) break;
  }
  return c;
}

function hsl(h: string): [number, number, number] {
  const [r, g, b] = canales(h).map((x) => x / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  if (!d) return [0, 0, l];
  const tono = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [tono * 60, d / (1 - Math.abs(2 * l - 1)), l];
}
function deHsl(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  return aHex(
    [0, 8, 4].map((n) => {
      const k = (n + h / 30) % 12;
      return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
    }),
  );
}
const rango = (modo: Modo) => (modo === 'oscuro' ? { de: 0, a: 0.2 } : { de: 1, a: 0.85 });
/** 0 = blanco o negro del todo; 100 = lo más suave que se permite. */
export function suavidad(fondo: string, modo: Modo) {
  const { de, a } = rango(modo);
  return Math.round(Math.min(1, Math.max(0, (hsl(fondo)[2] - de) / (a - de))) * 100);
}
/** Cambia la suavidad conservando el tono de `origen`. */
export function conSuavidad(origen: string, modo: Modo, v: number) {
  const { de, a } = rango(modo);
  const [h, s] = hsl(origen);
  return deHsl(h, Math.min(s, 0.6), de + ((a - de) * v) / 100);
}

export function derivar(p: Paleta, modo: Modo): Record<string, string> {
  const osc = modo === 'oscuro';
  const fondo = limitarFondo(p.fondo, osc);
  const base = legible(p.texto, fondo, 8, osc);
  const suave = mezclar(fondo, base, osc ? 0.07 : 0.05);
  const resalte = mezclar(fondo, base, osc ? 0.1 : 0.07);
  const texto = legible(base, resalte, 7, osc);
  const leer = (c: string) => legible(c, resalte, 4.5, osc);
  const acento = leer(p.acento);
  const pop = osc ? mezclar(fondo, base, 0.04) : fondo;
  const c: Record<string, string> = {
    background: fondo,
    foreground: texto,
    muted: suave,
    'muted-foreground': leer(mezclar(texto, fondo, 0.35)),
    popover: pop,
    'popover-foreground': texto,
    card: fondo,
    'card-foreground': texto,
    border: mezclar(fondo, base, osc ? 0.17 : 0.15),
    primary: acento,
    'primary-foreground': fondo,
    secondary: suave,
    'secondary-foreground': texto,
    accent: resalte,
    'accent-foreground': texto,
    ring: acento,
    warning: leer(osc ? '#fbbf24' : '#b45309'),
    error: leer(osc ? '#f87171' : '#dc2626'),
    success: leer(osc ? '#4ade80' : '#15803d'),
  };
  const vars: Record<string, string> = {};
  for (const k in c) vars[`--color-fd-${k}`] = c[k]!;
  vars['--dam-selection'] = acento + (osc ? '48' : '30');
  return vars;
}

export function paletaDe(a: Apariencia, modo: Modo): Paleta {
  const propia = a[modo] === 'propio' ? a.propios[modo] : undefined;
  return propia ?? TEMAS[modo].find((t) => t.id === a[modo]) ?? TEMAS[modo][0]!;
}

export function generarCss(a: Apariencia): string {
  const reglas: string[] = [];
  const bloque = (sel: string, v: Record<string, string>) =>
    reglas.push(`${sel}{${Object.entries(v).map(([k, x]) => `${k}:${x}`).join(';')}}`);

  if (a.claro !== 'original') bloque('html:root:not(.dark)', derivar(paletaDe(a, 'claro'), 'claro'));
  if (a.oscuro !== 'original')
    bloque('html:root.dark,html:root.dark #nd-sidebar', derivar(paletaDe(a, 'oscuro'), 'oscuro'));

  if (a.letra !== 100) reglas.push(`html:root{font-size:${a.letra}%}`);
  if (a.fuente === 'serif') bloque('html:root', { '--font-sans': "Georgia,'Iowan Old Style','Times New Roman',serif" });
  if (a.fuente === 'legible') bloque('html:root', { '--font-sans': 'var(--font-legible),Verdana,sans-serif' });
  if (a.ancho !== 'normal')
    reglas.push(`html:root #nd-page:not([data-full='true']){max-width:${a.ancho === 'ancho' ? '64rem' : '40rem'}}`);
  if (a.esquinas !== 'normal') {
    const r = a.esquinas === 'rectas' ? [0, 0, 0, 0, 0, 0] : [0.4, 0.625, 0.875, 1, 1.125, 1.25];
    const nombres = ['sm', 'md', 'lg', 'xl', '2xl', '3xl'];
    bloque('html:root', Object.fromEntries(nombres.map((k, i) => [`--radius-${k}`, `${r[i]}rem`])));
  }
  return reglas.length ? `@media screen{${reglas.join('')}}` : '';
}

/** Lo guardado puede estar roto o ser de otra versión: solo se acepta lo que encaja. */
export function validar(x: unknown): Apariencia {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const r: Apariencia = { ...POR_DEFECTO, propios: {} };
  const propios = (o.propios && typeof o.propios === 'object' ? o.propios : {}) as Record<string, Partial<Paleta> | null>;
  for (const m of ['claro', 'oscuro'] as const) {
    const p = propios[m];
    if (p && esHex(p.fondo) && esHex(p.texto) && esHex(p.acento))
      r.propios[m] = { fondo: p.fondo, texto: p.texto, acento: p.acento };
    const id = o[m];
    if ((id === 'propio' && r.propios[m]) || TEMAS[m].some((t) => t.id === id)) r[m] = id as string;
  }
  if (typeof o.letra === 'number' && o.letra >= LETRA.min && o.letra <= LETRA.max) r.letra = o.letra;
  const en = (obj: object, k: unknown) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(obj, k);
  if (en(FUENTES, o.fuente)) r.fuente = o.fuente as Apariencia['fuente'];
  if (en(ANCHOS, o.ancho)) r.ancho = o.ancho as Apariencia['ancho'];
  if (en(ESQUINAS, o.esquinas)) r.esquinas = o.esquinas as Apariencia['esquinas'];
  return r;
}

/** Se ejecuta antes de pintar, para que la página no parpadee con los colores por defecto. */
export const SCRIPT_INICIAL = `try{var d=JSON.parse(localStorage.getItem('${CLAVE}')||'{}');if(d.css){var s=document.createElement('style');s.id='${ID_ESTILO}';s.textContent=d.css;document.head.appendChild(s)}}catch(e){}`;
