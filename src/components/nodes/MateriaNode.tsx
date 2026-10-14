import { FC, memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { MateriaNodeType } from '../../types/flow';
import { EstadoMateria } from '../../types/materia';

const ESTILOS_ESTADO: Record<EstadoMateria, string> = {
  // Aprobada: Verde
  Aprobada: 'bg-emerald-100 border-emerald-500 text-emerald-950 shadow-md hover:bg-emerald-200 cursor-pointer',
  // Habilitada: Gris claro
  Habilitada: 'bg-slate-100 border-slate-300 text-slate-800 shadow-sm hover:bg-slate-200 cursor-pointer',
  // Bloqueada: Gris oscuro
  Bloqueada: 'bg-slate-700 border-slate-800 text-slate-300 cursor-not-allowed opacity-80',
};

const BADGE_ESTADO: Record<EstadoMateria, { texto: string; clases: string }> = {
  Aprobada: {
    texto: 'Aprobada',
    clases: 'bg-emerald-600 text-white',
  },
  Habilitada: {
    texto: 'Habilitada',
    clases: 'bg-slate-300 text-slate-800',
  },
  Bloqueada: {
    texto: 'Bloqueada',
    clases: 'bg-slate-900 text-slate-300',
  },
};

export const MateriaNode: FC<NodeProps<MateriaNodeType>> = memo(({ data }) => {
  const { materia, estado, onToggle } = data;
  const esBloqueada = estado === 'Bloqueada';
  const badge = BADGE_ESTADO[estado];
  const estiloCard = ESTILOS_ESTADO[estado];

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!esBloqueada) {
      onToggle(materia.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`relative w-56 rounded-xl border p-3.5 select-none transition-colors duration-150 ${estiloCard}`}
    >
      {/* Conexión entrante: izquierda */}
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-slate-500 !bg-white"
      />

      <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
        <span className="rounded bg-black/10 px-1.5 py-0.5 font-mono">
          #{materia.id}
        </span>
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${badge.clases}`}>
          {badge.texto}
        </span>
      </div>

      <h3 className="mt-2 text-xs font-bold leading-snug line-clamp-2">
        {materia.nombre}
      </h3>

      <div className="mt-2.5 flex items-center justify-between border-t border-black/10 pt-2 text-[10px] opacity-80">
        <span>Cuatr. {materia.cuatrimestre}</span>
        <span>
          {materia.correlativas.length > 0
            ? `${materia.correlativas.length} correlat.`
            : 'Inicial'}
        </span>
      </div>

      {/* Conexión saliente: derecha */}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-slate-500 !bg-white"
      />
    </div>
  );
});

MateriaNode.displayName = 'MateriaNode';
