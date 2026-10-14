import { Node } from '@xyflow/react';
import { Materia, EstadoMateria } from './materia';

export interface MateriaNodeData extends Record<string, unknown> {
  materia: Materia;
  estado: EstadoMateria;
  onToggle: (id: string) => void;
}

export type MateriaNodeType = Node<MateriaNodeData, 'materiaNode'>;
