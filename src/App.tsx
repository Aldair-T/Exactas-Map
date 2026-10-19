import { FC, useState, useMemo, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  GoogleAuthProvider, 
  User 
} from 'firebase/auth';
import { auth } from './config/firebase';
import { MateriasProvider, materiasPorCarrera } from './context/MateriasContext';
import { MapaMaterias } from './components/MapaMaterias';
import { WidgetProgreso } from './components/WidgetProgreso';

const carrerasNombres: Record<string, string> = {
  computacion: 'Licenciatura en Ciencias de la Computación',
  datos: 'Licenciatura en Ciencia de Datos',
};

export const App: FC = () => {
  const listaCarreras = useMemo(() => Object.keys(materiasPorCarrera), []);
  const [carreraActiva, setCarreraActiva] = useState<string>(listaCarreras[0] ?? 'computacion');
  const [usuario, setUsuario] = useState<User | null>(null);
  const [fotoNoDisponible, setFotoNoDisponible] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUsuario(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Error al iniciar sesión con Google:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const materiasCarreraActiva = useMemo(
    () => materiasPorCarrera[carreraActiva] ?? [],
    [carreraActiva]
  );

  return (
    <MateriasProvider>
      <div className="flex flex-col h-screen w-full bg-slate-950 text-slate-100 overflow-hidden">
        {/* Barra superior (Header) */}
        <header className="relative flex flex-col md:flex-row gap-4 md:gap-0 justify-between items-center p-4 bg-slate-900 border-b border-slate-800 z-10 shadow-sm">
          {/* Izquierda: Selector de carreras */}
          <div className="relative inline-flex items-center">
            <label htmlFor="carrera-select" className="sr-only">
              Seleccionar Carrera
            </label>
            <select
              id="carrera-select"
              value={carreraActiva}
              onChange={(e) => setCarreraActiva(e.target.value)}
              className="appearance-none bg-slate-800 hover:bg-slate-750 text-white font-medium text-xs sm:text-sm py-2 pl-3 pr-9 rounded-lg border border-slate-700 hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors cursor-pointer shadow-inner"
            >
              {listaCarreras.map((carreraId) => (
                <option key={carreraId} value={carreraId} className="bg-slate-900 text-white">
                  {carrerasNombres[carreraId] || carreraId.toUpperCase()}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Centro: Logo */}
          <img
            src="/logo.png"
            alt="Logo"
            className="relative md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 h-16"
          />

          {/* Derecha: Leyenda de estados y Autenticación */}
          <div className="flex flex-wrap justify-center items-center gap-3">

            {usuario ? (
              <div className="flex items-center gap-2.5 bg-slate-800/80 border border-slate-700 px-2.5 py-1.5 rounded-lg shadow-sm">
                {usuario.photoURL && fotoNoDisponible !== usuario.photoURL ? (
                  <img
                    src={usuario.photoURL}
                    alt="Foto de perfil"
                    referrerPolicy="no-referrer"
                    onError={() => setFotoNoDisponible(usuario.photoURL)}
                    className="block w-8 h-8 shrink-0 rounded-full object-cover ring-1 ring-emerald-500/50"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label="Foto de perfil no disponible"
                    className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-slate-700 text-slate-300 ring-1 ring-emerald-500/50"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
                    </svg>
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className="text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 px-2 py-1 rounded transition-colors border border-rose-900/40 ml-1 cursor-pointer"
                  title="Cerrar sesión"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-750 text-white border border-slate-700 hover:border-slate-600 text-xs sm:text-sm font-medium px-3 py-1.5 rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Iniciar sesión</span>
              </button>
            )}
          </div>
        </header>

        {/* Mapa interactivo con la carrera activa */}
        <main className="flex-1 w-full h-full relative">
          <MapaMaterias key={carreraActiva} materias={materiasCarreraActiva} />
          {/* Widget de progreso flotante abajo a la derecha */}
          <WidgetProgreso materias={materiasCarreraActiva} />
        </main>
      </div>
    </MateriasProvider>
  );
};

export default App;
