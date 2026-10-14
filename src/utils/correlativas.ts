import { Materia, EstadoMateria } from '../types/materia';

/**
 * Determina el estado académico de una materia en base a las materias aprobadas:
 * - 'Aprobada': Si su ID ya pertenece al conjunto de materias aprobadas.
 * - 'Habilitada': Si todas sus correlativas están aprobadas (o si no tiene correlativas).
 * - 'Bloqueada': Si le falta aprobar al menos una correlativa.
 */
export const calcularEstadoMateria = (
  materia: Materia,
  materiasAprobadas: string[]
): EstadoMateria => {
  if (materiasAprobadas.includes(materia.id)) {
    return 'Aprobada';
  }

  const correlativasCumplidas = materia.correlativas.every((correlativaId) =>
    materiasAprobadas.includes(correlativaId)
  );

  return correlativasCumplidas ? 'Habilitada' : 'Bloqueada';
};

/**
 * Obtiene las materias que dependen directa o indirectamente de una materia dada.
 * Útil para desmarcar en cascada cuando una materia fundacional se desaprueba.
 */
export const obtenerDependientesEnCascada = (
  idDesmarcado: string,
  todasLasMaterias: Materia[]
): Set<string> => {
  const dependientes = new Set<string>();
  const cola: string[] = [idDesmarcado];

  while (cola.length > 0) {
    const idActual = cola.shift()!;
    for (const mat of todasLasMaterias) {
      if (mat.correlativas.includes(idActual) && !dependientes.has(mat.id)) {
        dependientes.add(mat.id);
        cola.push(mat.id);
      }
    }
  }

  return dependientes;
};
