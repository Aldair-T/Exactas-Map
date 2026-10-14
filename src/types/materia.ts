export interface Materia {
  id: string;
  nombre: string;
  cuatrimestre: number;
  correlativas: string[];
}

export type EstadoMateria = 'Aprobada' | 'Habilitada' | 'Bloqueada';
