'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import { Check, RotateCcw, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  ANCHOS,
  ESQUINAS,
  FUENTES,
  LETRA,
  POR_DEFECTO,
  TEMAS,
  conSuavidad,
  derivar,
  esHex,
  paletaDe,
  suavidad,
  type Modo,
  type Paleta,
} from '@/lib/apariencia';
import { abrirPanel, cambiarApariencia, useApariencia, usePanelAbierto } from './almacen';

/** Se monta una vez en el layout raíz. No es modal: la página se ve cambiar mientras eliges. */
export function PanelApariencia() {
  const abierto = usePanelAbierto();
  useApariencia(); // también aplica lo guardado al cargar
  return abierto ? <Panel /> : null;
}

function Panel() {
  const a = useApariencia();
  const { resolvedTheme, setTheme } = useTheme();
  const modo: Modo = resolvedTheme === 'dark' ? 'oscuro' : 'claro';
  const p = paletaDe(a, modo);
  const ref = useRef<HTMLElement>(null);
  // Al arrastrar hasta blanco o negro puro se pierde el tono: se recuerda el de partida.
  const origen = useRef<{ generado: string; fondo: string } | null>(null);

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && abrirPanel(false);
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('keydown', tecla);
      if (antes?.isConnected) antes.focus({ preventScroll: true });
    };
  }, []);

  const editar = (cambio: Partial<Paleta>) =>
    cambiarApariencia({
      [modo]: 'propio',
      propios: { ...a.propios, [modo]: { fondo: p.fondo, texto: p.texto, acento: p.acento, ...cambio } },
    });

  const suavizar = (v: number) => {
    const base = origen.current?.generado === p.fondo ? origen.current.fondo : p.fondo;
    const fondo = conSuavidad(base, modo, v);
    origen.current = { generado: fondo, fondo: base };
    editar({ fondo });
  };

  const propia = a.propios[modo];

  return (
    <section
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-label="Apariencia"
      className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[55dvh] flex-col border-t bg-fd-popover text-sm text-fd-popover-foreground outline-none sm:inset-x-auto sm:inset-y-0 sm:end-0 sm:max-h-none sm:w-80 sm:border-s sm:border-t-0 print:hidden"
    >
      <header className="flex items-center justify-between gap-2 border-b px-4 py-2">
        <h2 className="font-semibold">Apariencia</h2>
        <button
          type="button"
          onClick={() => abrirPanel(false)}
          aria-label="Cerrar"
          className="inline-flex size-10 items-center justify-center rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          <X className="size-4" aria-hidden />
        </button>
      </header>

      <div className="flex flex-col gap-5 overflow-y-auto overscroll-contain p-4">
        <Grupo<Modo>
          titulo="Modo"
          valor={modo}
          opciones={{ claro: 'Claro', oscuro: 'Oscuro' }}
          alCambiar={(m) => setTheme(m === 'oscuro' ? 'dark' : 'light')}
        />

        <fieldset>
          <legend className="mb-2 font-medium">Tema {modo}</legend>
          <div className="grid grid-cols-3 gap-2">
            {TEMAS[modo].map((t) => (
              <Muestra
                key={t.id}
                nombre={t.nombre}
                paleta={t}
                modo={modo}
                activo={a[modo] === t.id}
                alElegir={() => cambiarApariencia({ [modo]: t.id })}
              />
            ))}
            {propia && (
              <Muestra
                nombre="El mío"
                paleta={propia}
                modo={modo}
                activo={a[modo] === 'propio'}
                alElegir={() => cambiarApariencia({ [modo]: 'propio' })}
              />
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-medium">Crea el tuyo</legend>
          <div className="flex flex-col gap-3">
            <Deslizador
              etiqueta={modo === 'oscuro' ? 'Negro más suave' : 'Blanco más suave'}
              valor={suavidad(p.fondo, modo)}
              min={0}
              max={100}
              paso={1}
              alCambiar={suavizar}
            />
            <Color etiqueta="Fondo" valor={p.fondo} alCambiar={(fondo) => editar({ fondo })} />
            <Color etiqueta="Texto" valor={p.texto} alCambiar={(texto) => editar({ texto })} />
            <Color etiqueta="Enlaces" valor={p.acento} alCambiar={(acento) => editar({ acento })} />
            <p className="text-xs text-fd-muted-foreground">
              Si un color no se lee bien, se ajusta solo al aplicarlo.
            </p>
          </div>
        </fieldset>

        <Deslizador
          etiqueta="Tamaño de letra"
          valor={a.letra}
          min={LETRA.min}
          max={LETRA.max}
          paso={LETRA.paso}
          sufijo="%"
          alCambiar={(letra) => cambiarApariencia({ letra })}
        />
        <Grupo titulo="Tipo de letra" valor={a.fuente} opciones={FUENTES} alCambiar={(fuente) => cambiarApariencia({ fuente })} />
        <Grupo titulo="Ancho de lectura" valor={a.ancho} opciones={ANCHOS} alCambiar={(ancho) => cambiarApariencia({ ancho })} />
        <Grupo titulo="Esquinas" valor={a.esquinas} opciones={ESQUINAS} alCambiar={(esquinas) => cambiarApariencia({ esquinas })} />

        <button
          type="button"
          onClick={() => cambiarApariencia({ ...POR_DEFECTO, propios: {} })}
          className="inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 font-medium hover:bg-fd-accent"
        >
          <RotateCcw className="size-4" aria-hidden />
          Restablecer todo
        </button>
        <p className="text-xs text-fd-muted-foreground">Se guarda solo en este navegador.</p>
      </div>
    </section>
  );
}

interface MuestraProps {
  nombre: string;
  paleta: Paleta;
  modo: Modo;
  activo: boolean;
  alElegir: () => void;
}

function Muestra({ nombre, paleta, modo, activo, alElegir }: MuestraProps) {
  const v = derivar(paleta, modo);
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={alElegir}
      className={cn('rounded-md border p-1 text-start text-xs', activo ? 'border-fd-primary' : 'hover:bg-fd-accent')}
    >
      <span
        aria-hidden
        className="flex h-10 items-center justify-between rounded-sm border px-2 text-sm font-semibold"
        style={{
          background: v['--color-fd-background'],
          color: v['--color-fd-foreground'],
          borderColor: v['--color-fd-border'],
        }}
      >
        Aa
        <span className="size-3 rounded-full" style={{ background: v['--color-fd-primary'] }} />
      </span>
      <span className="mt-1 flex items-center justify-between px-0.5">
        {nombre}
        {activo && <Check className="size-3 text-fd-primary" aria-hidden />}
      </span>
    </button>
  );
}

interface ColorProps {
  etiqueta: string;
  valor: string;
  alCambiar: (v: string) => void;
}

function Color({ etiqueta, valor, alCambiar }: ColorProps) {
  const [borrador, setBorrador] = useState<string | null>(null);
  return (
    <div className="flex items-center justify-between gap-3">
      <span>{etiqueta}</span>
      <span className="flex items-center gap-2">
        <input
          type="text"
          aria-label={`${etiqueta}: código hexadecimal`}
          value={borrador ?? valor}
          maxLength={7}
          spellCheck={false}
          onChange={(e) => {
            const t = e.target.value.trim();
            setBorrador(t);
            const hex = t.startsWith('#') ? t : `#${t}`;
            if (esHex(hex)) alCambiar(hex.toLowerCase());
          }}
          onBlur={() => setBorrador(null)}
          className="h-9 w-20 rounded-md border bg-fd-background px-2 font-mono text-xs"
        />
        <input
          type="color"
          aria-label={etiqueta}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          className="h-9 w-11 cursor-pointer rounded-md border bg-fd-background p-1"
        />
      </span>
    </div>
  );
}

interface DeslizadorProps {
  etiqueta: string;
  valor: number;
  min: number;
  max: number;
  paso: number;
  sufijo?: string;
  alCambiar: (v: number) => void;
}

function Deslizador({ etiqueta, valor, min, max, paso, sufijo, alCambiar }: DeslizadorProps) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex justify-between font-medium">
        {etiqueta}
        <span className="font-normal tabular-nums text-fd-muted-foreground">
          {valor}
          {sufijo}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={(e) => alCambiar(Number(e.target.value))}
        className="w-full cursor-pointer accent-fd-primary"
      />
    </label>
  );
}

interface GrupoProps<T extends string> {
  titulo: string;
  valor: T;
  opciones: Record<T, string>;
  alCambiar: (v: T) => void;
}

function Grupo<T extends string>({ titulo, valor, opciones, alCambiar }: GrupoProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{titulo}</legend>
      <div className="flex rounded-md border p-0.5">
        {(Object.keys(opciones) as T[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={valor === k}
            onClick={() => alCambiar(k)}
            className={cn(
              'flex-1 rounded-sm px-2 py-1.5 text-xs',
              valor === k ? 'bg-fd-accent font-medium text-fd-accent-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground',
            )}
          >
            {opciones[k]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
