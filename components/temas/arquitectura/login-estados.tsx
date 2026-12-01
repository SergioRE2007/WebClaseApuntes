'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  bloque,
  botonPrimario,
  botonSecundario,
  cabecera,
  etiqueta,
  malCaja,
  malTexto,
  tituloBloque,
} from '@/components/interactive/estilos';

type Fuente = 'fake' | 'firebase';
type Version = 'primera' | 'corregida';
type Estado = 'Initial' | 'LogginIn' | 'Error' | 'LoggedIn' | 'Crash';

const ETIQUETA: Record<Estado, string> = {
  Initial: 'Initial',
  LogginIn: 'LogginIn',
  Error: 'Error(message)',
  LoggedIn: 'LoggedIn(user)',
  Crash: 'la app se cierra',
};

const NADIE = 'failure(UserIsNotLoggedInException)';
const MALAS = 'failure(CredentialsNotValidException)';
const DENTRO = 'success(User)';

const selector =
  'min-h-10 w-full rounded-md border bg-fd-background px-2 text-sm text-fd-foreground sm:min-h-8';

/** Simula el recorrido login() → user → collect → uiState del login del 23/11. */
export function LoginEstados({ retardo = 1500 }: { retardo?: number }) {
  const [fuente, setFuente] = useState<Fuente>('fake');
  const [version, setVersion] = useState<Version>('corregida');
  const [user, setUser] = useState(NADIE);
  const [historial, setHistorial] = useState<Estado[]>(['Initial']);
  const [sinRespuesta, setSinRespuesta] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const estado = historial[historial.length - 1];

  const parar = () => {
    if (temporizador.current) clearTimeout(temporizador.current);
  };
  useEffect(() => parar, []);

  const publicar = (e: Estado) => setHistorial((h) => [...h, e].slice(-6));

  const abrir = (v: Version) => {
    parar();
    setUser(NADIE);
    setSinRespuesta(false);
    // El primer valor de user ya es un failure sin mensaje
    setHistorial(v === 'primera' ? ['Initial', 'Crash'] : ['Initial']);
  };

  const login = (bien: boolean) => {
    parar();
    setSinRespuesta(false);
    publicar('LogginIn');
    temporizador.current = setTimeout(() => {
      if (bien) {
        setUser(DENTRO);
        publicar('LoggedIn');
      } else if (fuente === 'fake') {
        setUser(MALAS);
        publicar('Error');
      } else {
        setSinRespuesta(true);
      }
    }, retardo);
  };

  const ocupado = estado === 'LogginIn' || estado === 'LoggedIn' || estado === 'Crash';

  return (
    <section aria-label="Estados del login" className={bloque}>
      <div className={cabecera}>
        <span className={etiqueta}>Demo</span>
        <p className={cn(tituloBloque, 'min-w-0 flex-1')}>De user a LoginUiState</p>
      </div>

      <div className="space-y-4 px-4 py-4 sm:px-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-fd-muted-foreground">
            <span className="block">Implementación del @Binds</span>
            <select
              value={fuente}
              onChange={(e) => {
                setFuente(e.target.value as Fuente);
                abrir(version);
              }}
              className={selector}
            >
              <option value="fake">AuthFakeLogin</option>
              <option value="firebase">AuthFirebase (la de clase)</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-medium text-fd-muted-foreground">
            <span className="block">collect del LoginViewModel</span>
            <select
              value={version}
              onChange={(e) => {
                const v = e.target.value as Version;
                setVersion(v);
                abrir(v);
              }}
              className={selector}
            >
              <option value="corregida">Mira el tipo de la excepción</option>
              <option value="primera">Primera versión, con message!!</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={ocupado} onClick={() => login(true)} className={botonPrimario}>
            <Play className="size-3.5" aria-hidden />
            Login con datos buenos
          </button>
          <button type="button" disabled={ocupado} onClick={() => login(false)} className={botonSecundario}>
            Login con datos malos
          </button>
          <button type="button" onClick={() => abrir(version)} className={botonSecundario}>
            <RotateCcw className="size-3.5" aria-hidden />
            Empezar de cero
          </button>
        </div>

        <div className="space-y-3 text-sm">
          <div>
            <p className="mb-1 text-xs font-medium text-fd-muted-foreground">Valor de user</p>
            <code className="block break-words rounded-md border bg-fd-muted/40 px-3 py-2 text-[12.5px]">{user}</code>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-fd-muted-foreground">Valores de uiState</p>
            <ol className="flex flex-wrap items-center gap-1.5">
              {historial.map((e, i) => (
                <li key={`${i}-${e}`} className="flex items-center gap-1.5">
                  {i > 0 && (
                    <span className="text-fd-muted-foreground" aria-hidden>
                      →
                    </span>
                  )}
                  <span
                    className={cn(
                      'rounded border px-1.5 py-0.5 font-mono text-xs',
                      i === historial.length - 1 ? 'border-fd-foreground' : 'text-fd-muted-foreground',
                    )}
                  >
                    {ETIQUETA[e]}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div aria-live="polite" className="text-sm text-fd-muted-foreground">
          {estado === 'Initial' && <p>Se pinta el formulario. Todavía no ha entrado nadie.</p>}
          {estado === 'LogginIn' && !sinRespuesta && <p>Campos desactivados y rueda dentro del botón.</p>}
          {estado === 'Error' && <p>Se pinta el formulario con los campos en rojo y el mensaje.</p>}
          {estado === 'LoggedIn' && <p>No se pinta nada: LaunchedEffect llama a toHome() y se navega a las tareas.</p>}
          {estado === 'Crash' && (
            <p className={cn('rounded-md border px-3 py-2', malCaja)}>
              <span className={cn('font-medium', malTexto)}>NullPointerException. </span>
              El valor inicial de user es una excepción sin mensaje y message!! falla nada más abrir.
            </p>
          )}
          {sinRespuesta && (
            <p className={cn('rounded-md border px-3 py-2', malCaja)}>
              <span className={cn('font-medium', malTexto)}>Se queda cargando. </span>
              runCatching se queda con el fallo y user no cambia, así que el ViewModel no recibe nada.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
