'use client';

import { Palette } from 'lucide-react';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { cn } from '@/lib/cn';
import { abrirPanel, usePanelAbierto } from './almacen';

/** Sustituye al selector de Fumadocs: botón de Apariencia y, al lado, el de claro/oscuro. */
export function SelectorTema({ className }: { className?: string }) {
  const abierto = usePanelAbierto();
  return (
    <span className={cn('inline-flex items-center gap-1', className?.includes('ms-auto') && 'ms-auto')}>
      <button
        type="button"
        aria-label="Apariencia: temas y colores"
        title="Apariencia"
        aria-expanded={abierto}
        onClick={() => abrirPanel(!abierto)}
        className="inline-flex size-8 items-center justify-center rounded-md text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
      >
        <Palette className="size-4" aria-hidden />
      </button>
      <ThemeSwitch className={className} />
    </span>
  );
}
