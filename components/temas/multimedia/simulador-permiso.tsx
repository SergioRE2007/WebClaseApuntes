'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';
import { bloque, botonPrimario, botonSecundario, cabecera, etiqueta, malTexto, okTexto, tituloBloque } from '@/components/interactive/estilos';

type Estado = 'sinPedir' | 'denegado' | 'bloqueado' | 'concedido' | 'unaVez' | 'caducado';

const TEXTO: Record<Estado, string> = {
  sinPedir: 'Todavía no se ha pedido.',
  denegado: 'Denegado una vez. Se puede volver a pedir.',
  bloqueado: 'Denegado dos veces. El sistema ya no enseña el diálogo.',
  concedido: 'Concedido mientras se usa la aplicación.',
  unaVez: 'Concedido solo esta vez.',
  caducado: 'El permiso de una sola vez ha caducado. Hay que pedirlo otra vez.',
};

const INICIO = 'Pulsa «Attach photo from camera».';

/** Demo: qué hace el botón de la cámara según el estado del permiso (Android 11 o superior). */
export function SimuladorPermiso({ titulo = 'El botón de la cámara y el permiso' }: { titulo?: string }) {
  const [estado, setEstado] = useState<Estado>('sinPedir');
  const [denegaciones, setDenegaciones] = useState(0);
  const [dialogo, setDialogo] = useState(false);
  const [aviso, setAviso] = useState(INICIO);

  const concedido = estado === 'concedido' || estado === 'unaVez';

  const pulsar = () => {
    if (concedido) {
      setAviso('isGranted es true: se llama a toCamera() y se abre la pantalla de la cámara.');
    } else if (estado === 'bloqueado') {
      setAviso('Se llama a launchPermissionRequest(), pero no sale ningún diálogo: parece que el botón no hace nada.');
    } else {
      setDialogo(true);
      setAviso('isGranted es false: se llama a launchPermissionRequest() y el sistema enseña el diálogo.');
    }
  };

  const responder = (r: 'siempre' | 'unaVez' | 'no') => {
    setDialogo(false);
    if (r === 'no') {
      const n = denegaciones + 1;
      setDenegaciones(n);
      setEstado(n >= 2 ? 'bloqueado' : 'denegado');
      setAviso('El usuario ha dicho que no. La app no abre la cámara.');
    } else {
      setDenegaciones(0);
      setEstado(r === 'siempre' ? 'concedido' : 'unaVez');
      setAviso('Permiso concedido, pero no se navega solo: con el código de clase hay que pulsar el botón otra vez.');
    }
  };

  const cerrar = () => {
    if (estado === 'unaVez') setEstado('caducado');
    setAviso('La app se ha cerrado y, un tiempo después, se ha vuelto a abrir.');
  };

  const reiniciar = () => {
    setEstado('sinPedir');
    setDenegaciones(0);
    setDialogo(false);
    setAviso(INICIO);
  };

  return (
    <section aria-label={titulo} className={bloque}>
      <div className={cabecera}>
        <span className={etiqueta}>Demo</span>
        <p className={cn(tituloBloque, 'min-w-0 flex-1')}>{titulo}</p>
      </div>
      <div className="grid gap-4 px-4 py-4 sm:grid-cols-2 sm:px-5">
        <div className="grid min-w-0 content-start gap-3 rounded-md border p-3">
          <button type="button" className={botonPrimario} onClick={pulsar} disabled={dialogo}>
            Attach photo from camera
          </button>
          {dialogo && (
            <div role="group" aria-label="Diálogo de permiso" className="grid gap-2 rounded-md border p-3">
              <p className="text-sm">¿Permitir que ToDoOfflineFirst haga fotos y grabe vídeos?</p>
              <button type="button" className={botonSecundario} onClick={() => responder('siempre')}>
                Mientras se usa la aplicación
              </button>
              <button type="button" className={botonSecundario} onClick={() => responder('unaVez')}>
                Solo esta vez
              </button>
              <button type="button" className={botonSecundario} onClick={() => responder('no')}>
                No permitir
              </button>
            </div>
          )}
        </div>
        <div className="grid min-w-0 content-start gap-2 text-sm" aria-live="polite">
          <p>
            <code className="font-mono text-[0.8125rem]">status.isGranted</code>:{' '}
            <span className={concedido ? okTexto : malTexto}>{String(concedido)}</span>
          </p>
          <p>{TEXTO[estado]}</p>
          <p className="text-fd-muted-foreground">{aviso}</p>
        </div>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <button type="button" className={botonSecundario} onClick={cerrar} disabled={dialogo}>
            Cerrar la app y abrirla más tarde
          </button>
          <button type="button" className={botonSecundario} onClick={reiniciar}>
            <RotateCcw className="size-3.5" aria-hidden />
            Reiniciar
          </button>
        </div>
      </div>
    </section>
  );
}
