import { FC, useEffect, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  NodeTypes,
  NodeChange,
} from '@xyflow/react';
import { Materia } from '../types/materia';
import { MateriaNodeType } from '../types/flow';
import { useMaterias } from '../context/MateriasContext';
import {
  generarNodosMaterias,
  generarEdgesCorrelativas,
} from '../utils/flowTransform';
import { MateriaNode } from './nodes/MateriaNode';

const nodeTypes: NodeTypes = {
  materiaNode: MateriaNode,
};

interface MapaMateriasProps {
  materias: Materia[];
}

export const MapaMaterias: FC<MapaMateriasProps> = ({ materias }) => {
  const { materiasAprobadas, toggleAprobada, getEstadoMateria } = useMaterias();

  const nodosIniciales = useMemo(
    () => generarNodosMaterias(materias, getEstadoMateria, toggleAprobada),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [materias]
  );

  const edgesIniciales = useMemo(
    () => generarEdgesCorrelativas(materias, materiasAprobadas),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [materias]
  );

  const [nodes, setNodes, onNodesChangeReactFlow] = useNodesState<MateriaNodeType>(nodosIniciales);
  const [edges, setEdges, onEdgesChange] = useEdgesState(edgesIniciales);

  // Actualiza el estado académico y las aristas sin resetear las posiciones modificadas por el usuario
  useEffect(() => {
    setNodes((nodosActuales) => {
      // Si la lista de nodos está vacía o cambiaron las materias (IDs diferentes), regeneramos
      const materiasIdsActuales = new Set(nodosActuales.map((n) => n.id));
      const sonMismasMaterias =
        materias.length === nodosActuales.length &&
        materias.every((m) => materiasIdsActuales.has(m.id));

      if (!sonMismasMaterias) {
        return generarNodosMaterias(materias, getEstadoMateria, toggleAprobada);
      }

      // Conservamos la posición X/Y intacta y actualizamos únicamente data.estado y data.onToggle
      return nodosActuales.map((node) => {
        const materia = materias.find((m) => m.id === node.id);
        if (!materia) return node;

        const nuevoEstado = getEstadoMateria(materia);
        return {
          ...node,
          data: {
            ...node.data,
            materia,
            estado: nuevoEstado,
            onToggle: toggleAprobada,
          },
        };
      });
    });

    setEdges(generarEdgesCorrelativas(materias, materiasAprobadas));
  }, [materias, materiasAprobadas, getEstadoMateria, toggleAprobada, setNodes, setEdges]);

  // Intercepta onNodesChange para bloquear el eje X al arrastrar (drag),
  // permitiendo que los nodos se muevan libremente solo en el eje Y
  const handleNodesChange = useCallback(
    (changes: NodeChange<MateriaNodeType>[]) => {
      const cambiosFiltrados = changes.map((change) => {
        if (change.type === 'position' && change.position) {
          const nodoActual = nodes.find((n) => n.id === change.id);
          if (nodoActual) {
            return {
              ...change,
              position: {
                x: nodoActual.position.x, // Eje X bloqueado en su columna original
                y: change.position.y,     // Eje Y libre (arriba / abajo)
              },
            };
          }
        }
        return change;
      });

      onNodesChangeReactFlow(cambiosFiltrados);
    },
    [nodes, onNodesChangeReactFlow]
  );

  return (
    <div className="flex-1 w-full h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={1.5}
      >
        <Background color="#334155" variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls className="bg-slate-800 border-slate-700 text-slate-200 fill-slate-200" />
      </ReactFlow>
    </div>
  );
};

export default MapaMaterias;
