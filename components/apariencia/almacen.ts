'use client';

import { useSyncExternalStore } from 'react';
import { CLAVE, EVENTO, ID_ESTILO, POR_DEFECTO, generarCss, validar, type Apariencia } from '@/lib/apariencia';

let estado: Apariencia = POR_DEFECTO;
let iniciado = false;
const oyentes = new Set<() => void>();

function leer(): Apariencia {
  try {
    return validar(JSON.parse(localStorage.getItem(CLAVE) ?? '{}').estado);
  } catch {
    return POR_DEFECTO;
  }
}

function aplicar() {
  const css = generarCss(estado);
  let el = document.getElementById(ID_ESTILO);
  if (!el) {
    el = document.createElement('style');
    el.id = ID_ESTILO;
    document.head.appendChild(el);
  }
  if (el.textContent !== css) {
    el.textContent = css;
    window.dispatchEvent(new Event(EVENTO));
  }
  return css;
}

export function cambiarApariencia(cambios: Partial<Apariencia>) {
  estado = { ...estado, ...cambios };
  const css = aplicar();
  try {
    localStorage.setItem(CLAVE, JSON.stringify({ estado, css }));
  } catch {
    // Sin almacenamiento (modo privado): se aplica igual, pero no se recuerda.
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  if (!iniciado) {
    iniciado = true;
    estado = leer();
    aplicar();
    window.addEventListener('storage', (e) => {
      if (e.key !== CLAVE && e.key !== null) return;
      estado = leer();
      aplicar();
      oyentes.forEach((x) => x());
    });
  }
  oyentes.add(f);
  return () => void oyentes.delete(f);
}

export function useApariencia() {
  return useSyncExternalStore(suscribir, () => estado, () => POR_DEFECTO);
}

/* ---------- Panel abierto o cerrado ---------- */
let abierto = false;
const oyentesPanel = new Set<() => void>();

export function abrirPanel(v: boolean) {
  abierto = v;
  oyentesPanel.forEach((f) => f());
}

export function usePanelAbierto() {
  return useSyncExternalStore(
    (f) => {
      oyentesPanel.add(f);
      return () => void oyentesPanel.delete(f);
    },
    () => abierto,
    () => false,
  );
}
