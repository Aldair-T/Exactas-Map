export interface Materia {
  id: string;
  nombre: string;
  cuatrimestre: number;
  correlativas: string[];
}

export type EstadoMateria = 'Aprobada' | 'Habilitada' | 'Bloqueada';

export type CarreraId = 'computacion' | 'datos' | string;

export type MateriasPorCarrera = Record<string, Materia[]>;

