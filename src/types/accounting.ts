export type TipoCuenta = 'activo' | 'pasivo' | 'patrimonio' | 'ingreso' | 'gasto';

export interface Cuenta {
  id: string;
  codigo: string;
  nombre: string;
  tipo: TipoCuenta;
  activa: boolean;
}

export interface Movimiento {
  cuentaId: string;
  debe: number;
  haber: number;
}

export interface Asiento {
  id: string;
  fecha: string;
  descripcion: string;
  movimientos: Movimiento[];
}
