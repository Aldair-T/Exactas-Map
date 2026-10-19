import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  ReactNode,
  FC,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import materiasDataRaw from '../data/materias.json';
import { Materia, EstadoMateria, MateriasPorCarrera } from '../types/materia';
import { calcularEstadoMateria, obtenerDependientesEnCascada } from '../utils/correlativas';

export const materiasPorCarrera: MateriasPorCarrera = materiasDataRaw as MateriasPorCarrera;

interface MateriasContextType {
  materiasAprobadas: string[];
  toggleAprobada: (id: string) => void;
  getEstadoMateria: (materia: Materia) => EstadoMateria;
}

const STORAGE_KEY = 'progresoInvitado';
// Todas las materias de todas las carreras para cálculo de dependientes o búsquedas por ID
const todasLasMaterias: Materia[] = Object.values(materiasPorCarrera).flat();


const MateriasContext = createContext<MateriasContextType | undefined>(undefined);

interface MateriasProviderProps {
  children: ReactNode;
}

export const MateriasProvider: FC<MateriasProviderProps> = ({ children }) => {
  const [usuario, setUsuario] = useState<User | null>(null);
  const usuarioRef = useRef<User | null>(null);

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

  // Mantener referencia actualizada del usuario para callbacks asíncronos
  useEffect(() => {
    usuarioRef.current = usuario;
  }, [usuario]);

  // Escuchar cambios de autenticación y sincronizar con Firestore o LocalStorage
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUsuario(currentUser);

      if (currentUser) {
        try {
          const userDocRef = doc(db, 'usuarios', currentUser.uid);
          const docSnap = await getDoc(userDocRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            if (Array.isArray(data?.materiasAprobadas)) {
              setMateriasAprobadas(data.materiasAprobadas);
            }
          }
        } catch (error) {
          console.error('Error al obtener materias desde Firestore:', error);
        }
      } else {
        // Modo Invitado: recuperar progreso del LocalStorage
        try {
          const guardadas = localStorage.getItem('progresoInvitado');
          if (guardadas) {
            const parsed = JSON.parse(guardadas);
            if (Array.isArray(parsed) && parsed.every((id) => typeof id === 'string')) {
              setMateriasAprobadas(parsed);
              return;
            }
          }
        } catch (error) {
          console.error('Error al leer progresoInvitado de localStorage:', error);
        }
        setMateriasAprobadas([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Sincronización con LocalStorage ante cambios en materiasAprobadas cuando es invitado
  useEffect(() => {
    if (!usuario) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(materiasAprobadas));
      } catch (error) {
        console.error('Error al persistir en localStorage:', error);
      }
    }
  }, [materiasAprobadas, usuario]);

  const toggleAprobada = useCallback((id: string) => {
    setMateriasAprobadas((prev) => {
      let nuevoArray: string[];
      const estaAprobada = prev.includes(id);

      if (estaAprobada) {
        // Al desaprobar una materia, se aplica efecto cascada:
        // Se desaprueba esta materia y cualquier materia avanzada que dependa de ella.
        const dependientes = obtenerDependientesEnCascada(id, todasLasMaterias);
        nuevoArray = prev.filter((materiaId) => materiaId !== id && !dependientes.has(materiaId));
      } else {
        // Para aprobar, verificamos que sus correlativas estén cumplidas
        const materia = todasLasMaterias.find((m) => m.id === id);
        if (!materia) return prev;

        const habilitada = materia.correlativas.every((corrId) => prev.includes(corrId));
        if (!habilitada) {
          // Si está bloqueada, no se puede aprobar directamente
          return prev;
        }

        nuevoArray = [...prev, id];
      }

      // Si hay usuario logueado, sincronizar con Firestore. Si es null, guardar en LocalStorage (Modo Invitado)
      const currentUser = usuarioRef.current;
      if (currentUser) {
        setDoc(doc(db, 'usuarios', currentUser.uid), { materiasAprobadas: nuevoArray }).catch(
          (error) => {
            console.error('Error al guardar materias en Firestore:', error);
          }
        );
      } else {
        try {
          localStorage.setItem('progresoInvitado', JSON.stringify(nuevoArray));
        } catch (error) {
          console.error('Error al guardar progresoInvitado en localStorage:', error);
        }
      }

      return nuevoArray;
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
