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
import materiasData from '../data/materias.json';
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

const todasLasMaterias: Materia[] = materiasData;

export const MapaMaterias: FC = () => {
  const { materiasAprobadas, toggleAprobada, getEstadoMateria } = useMaterias();

  const nodosIniciales = useMemo(
    () => generarNodosMaterias(todasLasMaterias, getEstadoMateria, toggleAprobada),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const edgesIniciales = useMemo(
    () => generarEdgesCorrelativas(todasLasMaterias, materiasAprobadas),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [nodes, setNodes, onNodesChangeReactFlow] = useNodesState<MateriaNodeType>(nodosIniciales);
  const [edges, setEdges, onEdgesChange] = useEdgesState(edgesIniciales);

  // Sincroniza datos y estados de nodos y aristas cuando cambia el estado global (Context API)
  useEffect(() => {
    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        const materia = todasLasMaterias.find((m) => m.id === node.id);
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
      })
    );

    setEdges(generarEdgesCorrelativas(todasLasMaterias, materiasAprobadas));
  }, [materiasAprobadas, getEstadoMateria, toggleAprobada, setNodes, setEdges]);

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
    <div className="flex flex-col h-screen w-full bg-slate-950 text-slate-100">
      <header className="p-4 bg-slate-900 border-b border-slate-800 flex flex-wrap justify-between items-center gap-4 z-10 shadow-sm">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Mapa de Correlativas (Grafo)
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Haz clic en las materias habilitadas para aprobarlas. Puedes reorganizar los nodos verticalmente.
          </p>
        </div>

        {/* Referencias visuales */}
        <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500" />
            <span className="text-slate-200 font-medium">Aprobada (Verde)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-slate-200" />
            <span className="text-slate-200 font-medium">Habilitada (Gris claro)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-slate-700 border border-slate-600" />
            <span className="text-slate-400 font-medium">Bloqueada (Gris oscuro)</span>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full h-full relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={handleNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.2}
          maxZoom={1.5}
          defaultEdgeOptions={{
            type: 'smoothstep',
          }}
        >
          <Background color="#334155" variant={BackgroundVariant.Dots} gap={20} size={1} />
          <Controls className="bg-slate-800 border-slate-700 text-slate-200 fill-slate-200" />
        </ReactFlow>
      </main>
    </div>
  );
};

export default MapaMaterias;
