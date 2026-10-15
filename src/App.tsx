import { FC, useState, useMemo } from 'react';
import { MateriasProvider, materiasPorCarrera } from './context/MateriasContext';
import { MapaMaterias } from './components/MapaMaterias';

const carrerasNombres: Record<string, string> = {
  computacion: 'Licenciatura en Ciencias de la Computación',
  datos: 'Licenciatura en Ciencia de Datos',
};

export const App: FC = () => {
  const listaCarreras = useMemo(() => Object.keys(materiasPorCarrera), []);
  const [carreraActiva, setCarreraActiva] = useState<string>(listaCarreras[0] ?? 'computacion');

  const materiasCarreraActiva = useMemo(
    () => materiasPorCarrera[carreraActiva] ?? [],
    [carreraActiva]
  );

  return (
    <MateriasProvider>
      <div className="flex flex-col h-screen w-full bg-slate-950 text-slate-100 overflow-hidden">
        {/* Barra superior (Header) oscura */}
        <header className="p-4 bg-slate-900 border-b border-slate-800 flex flex-wrap justify-between items-center gap-4 z-10 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Exactas Map
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Plan de correlativas interactivo
              </p>
            </div>

            {/* Selector estilizado de carrera */}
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
          </div>

          {/* Referencias visuales */}
          <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-slate-200 font-medium">Aprobada</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-slate-200" />
              <span className="text-slate-200 font-medium">Habilitada</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-slate-700 border border-slate-600" />
              <span className="text-slate-400 font-medium">Bloqueada</span>
            </div>
          </div>
        </header>

        {/* Mapa interactivo con la carrera activa */}
        <main className="flex-1 w-full h-full relative">
          <MapaMaterias key={carreraActiva} materias={materiasCarreraActiva} />
        </main>
      </div>
    </MateriasProvider>
  );
};

export default App;

