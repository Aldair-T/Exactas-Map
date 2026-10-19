import { FC, useMemo, useState } from 'react';
import { useMaterias } from '../context/MateriasContext';
import { Materia } from '../types/materia';

interface WidgetProgresoProps {
  materias: Materia[];
}

export const WidgetProgreso: FC<WidgetProgresoProps> = ({ materias }) => {
  const { materiasAprobadas } = useMaterias();
  const [isOpen, setIsOpen] = useState(false);

  // Filtrar las materias aprobadas que corresponden a la carrera activa
  const aprobadasCarrera = useMemo(() => {
    const idsCarrera = new Set(materias.map((m) => m.id));
    return materiasAprobadas.filter((id) => idsCarrera.has(id));
  }, [materias, materiasAprobadas]);

  const total = materias.length;
  const cantidadAprobadas = aprobadasCarrera.length;
  const porcentaje = total > 0 ? Math.round((cantidadAprobadas / total) * 100) : 0;

  return (
    <div className="fixed bottom-6 right-6 z-30">
      {/* Botón flotante circular para móviles cuando está cerrado */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Abrir progreso de carrera"
        className={`md:hidden ${
          isOpen ? 'hidden' : 'flex'
        } items-center justify-center w-14 h-14 rounded-full bg-white/10 backdrop-blur-md border-2 border-emerald-500 text-emerald-400 font-bold text-sm shadow-xl shadow-black/50 hover:bg-zinc-800 transition-all cursor-pointer`}
      >
        {porcentaje}%
      </button>

      {/* Tarjeta de progreso: visible siempre en desktop (md:flex), o en móviles si isOpen === true */}
      <div
        className={`${
          isOpen ? 'flex' : 'hidden'
        } md:flex flex-col bg-white/10 backdrop-blur-sm border border-zinc-800 rounded-xl p-4 text-zinc-100 shadow-2xl w-72 transition-all`}
      >
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-zinc-200">Progreso de Carrera</span>

          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-emerald-400">{porcentaje}%</span>

            {/* Botón cerrar para móviles */}
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden text-zinc-400 hover:text-white p-1 rounded-md hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Cerrar progreso"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="w-full bg-zinc-800 h-2.5 rounded-full overflow-hidden mb-3">
          <div
            className="bg-emerald-500 h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${porcentaje}%` }}
          />
        </div>

        {/* Texto de materias */}
        <p className="text-xs text-zinc-400 font-medium">
          {cantidadAprobadas} / {total} materias
        </p>
      </div>
    </div>
  );
};

export default WidgetProgreso;
