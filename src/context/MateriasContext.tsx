import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
  FC,
} from 'react';
import materiasDataRaw from '../data/materias.json';
import { Materia, EstadoMateria, MateriasPorCarrera } from '../types/materia';
import { calcularEstadoMateria, obtenerDependientesEnCascada } from '../utils/correlativas';

export const materiasPorCarrera: MateriasPorCarrera = materiasDataRaw as MateriasPorCarrera;

interface MateriasContextType {
  materiasAprobadas: string[];
  toggleAprobada: (id: string) => void;
  getEstadoMateria: (materia: Materia) => EstadoMateria;
}

const STORAGE_KEY = 'mapa_correlativas_aprobadas';
// Todas las materias de todas las carreras para cálculo de dependientes o búsquedas por ID
const todasLasMaterias: Materia[] = Object.values(materiasPorCarrera).flat();


const MateriasContext = createContext<MateriasContextType | undefined>(undefined);

interface MateriasProviderProps {
  children: ReactNode;
}

export const MateriasProvider: FC<MateriasProviderProps> = ({ children }) => {
  const [materiasAprobadas, setMateriasAprobadas] = useState<string[]>(() => {
    try {
      const guardadas = localStorage.getItem(STORAGE_KEY);
      if (guardadas) {
        const parsed = JSON.parse(guardadas);
        if (Array.isArray(parsed) && parsed.every((id) => typeof id === 'string')) {
          return parsed;
        }
      }
    } catch (error) {
      console.error('Error al leer de localStorage:', error);
    }
    return [];
  });

  // Sincronización con LocalStorage ante cambios en materiasAprobadas
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(materiasAprobadas));
    } catch (error) {
      console.error('Error al persistir en localStorage:', error);
    }
  }, [materiasAprobadas]);

  const toggleAprobada = useCallback((id: string) => {
    setMateriasAprobadas((prev) => {
      const estaAprobada = prev.includes(id);

      if (estaAprobada) {
        // Al desaprobar una materia, se aplica efecto cascada:
        // Se desaprueba esta materia y cualquier materia avanzada que dependa de ella.
        const dependientes = obtenerDependientesEnCascada(id, todasLasMaterias);
        return prev.filter((materiaId) => materiaId !== id && !dependientes.has(materiaId));
      } else {
        // Para aprobar, verificamos que sus correlativas estén cumplidas
        const materia = todasLasMaterias.find((m) => m.id === id);
        if (!materia) return prev;

        const habilitada = materia.correlativas.every((corrId) => prev.includes(corrId));
        if (!habilitada) {
          // Si está bloqueada, no se puede aprobar directamente
          return prev;
        }

        return [...prev, id];
      }
    });
  }, []);

  const getEstadoMateria = useCallback(
    (materia: Materia): EstadoMateria => {
      return calcularEstadoMateria(materia, materiasAprobadas);
    },
    [materiasAprobadas]
  );

  return (
    <MateriasContext.Provider
      value={{
        materiasAprobadas,
        toggleAprobada,
        getEstadoMateria,
      }}
    >
      {children}
    </MateriasContext.Provider>
  );
};

export const useMaterias = (): MateriasContextType => {
  const context = useContext(MateriasContext);
  if (!context) {
    throw new Error('useMaterias debe ser utilizado dentro de un MateriasProvider');
  }
  return context;
};
