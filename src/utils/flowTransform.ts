import { Edge, MarkerType } from '@xyflow/react';
import { Materia, EstadoMateria } from '../types/materia';
import { MateriaNodeType } from '../types/flow';

const ANCHO_COLUMNA_X = 280; // Exactamente cuatrimestre * 250
const ESPACIADO_FILA_Y = 180;
const OFFSET_INICIAL_Y = 50;

/**
 * Transforma la lista de materias en nodos de ReactFlow organizados en columnas por cuatrimestre.
 * La posición X se calcula exactamente multiplicando el cuatrimestre por 250 (ej: cuatrimestre * 250).
 * La posición Y se calcula de forma escalonada según el número de materia en dicho cuatrimestre.
 */
export const generarNodosMaterias = (
  materias: Materia[],
  getEstadoMateria: (materia: Materia) => EstadoMateria,
  onToggle: (id: string) => void
): MateriaNodeType[] => {
  const conteoPorCuatrimestre: Record<number, number> = {};

  return materias.map((materia) => {
    const indiceEnCuatrimestre = conteoPorCuatrimestre[materia.cuatrimestre] ?? 0;
    conteoPorCuatrimestre[materia.cuatrimestre] = indiceEnCuatrimestre + 1;

    // Posición x calculada exactamente como cuatrimestre * 250
    const posX = materia.cuatrimestre * ANCHO_COLUMNA_X;
    const posY = OFFSET_INICIAL_Y + indiceEnCuatrimestre * ESPACIADO_FILA_Y;

    return {
      id: materia.id,
      type: 'materiaNode',
      position: { x: posX, y: posY },
      data: {
        materia,
        estado: getEstadoMateria(materia),
        onToggle,
      },
    };
  });
};

/**
 * Lee las correlativas de cada materia y genera las aristas (edges/flechas curvas)
 * conectando el nodo correlativa (source) con la materia que la requiere (target).
 */
export const generarEdgesCorrelativas = (
  materias: Materia[],
  materiasAprobadas: string[]
): Edge[] => {
  const edges: Edge[] = [];

  for (const materia of materias) {
    for (const correlativaId of materia.correlativas) {
      const correlativaAprobada = materiasAprobadas.includes(correlativaId);
      const esAnimada = correlativaAprobada && !materiasAprobadas.includes(materia.id);
      const colorFlecha = esAnimada ? '#f3ecec' : correlativaAprobada ? '#10b981' : '#64748b';

      edges.push({
        id: `e-${correlativaId}->${materia.id}`,
        source: correlativaId,
        target: materia.id,
        type: 'default', // Flechas curvas/suaves
        animated: esAnimada,
        style: {
          stroke: colorFlecha,
          strokeWidth: 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 16,
          height: 16,
          color: colorFlecha,
        },
      });
    }
  }

  return edges;
};
