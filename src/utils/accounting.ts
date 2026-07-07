import type { Asiento, Cuenta, TipoCuenta } from '../types/accounting';

const TIPOS_DEUDORES: TipoCuenta[] = ['activo', 'gasto'];

export function esNaturalezaDeudora(tipo: TipoCuenta): boolean {
  return TIPOS_DEUDORES.includes(tipo);
}

export function totalDebe(asiento: Asiento): number {
  return asiento.movimientos.reduce((acc, m) => acc + m.debe, 0);
}

export function totalHaber(asiento: Asiento): number {
  return asiento.movimientos.reduce((acc, m) => acc + m.haber, 0);
}

export function asientoBalanceado(asiento: Asiento): boolean {
  const debe = totalDebe(asiento);
  const haber = totalHaber(asiento);
  return debe > 0 && Math.abs(debe - haber) < 0.005;
}

export interface SaldoCuenta {
  cuenta: Cuenta;
  debe: number;
  haber: number;
  saldo: number;
}

export function calcularSaldos(cuentas: Cuenta[], asientos: Asiento[]): SaldoCuenta[] {
  const totales = new Map<string, { debe: number; haber: number }>();
  for (const cuenta of cuentas) {
    totales.set(cuenta.id, { debe: 0, haber: 0 });
  }
  for (const asiento of asientos) {
    for (const mov of asiento.movimientos) {
      const acumulado = totales.get(mov.cuentaId);
      if (!acumulado) continue;
      acumulado.debe += mov.debe;
      acumulado.haber += mov.haber;
    }
  }
  return cuentas.map((cuenta) => {
    const { debe, haber } = totales.get(cuenta.id)!;
    const saldo = esNaturalezaDeudora(cuenta.tipo) ? debe - haber : haber - debe;
    return { cuenta, debe, haber, saldo };
  });
}

export interface BalanceGeneral {
  activos: SaldoCuenta[];
  pasivos: SaldoCuenta[];
  patrimonio: SaldoCuenta[];
  totalActivo: number;
  totalPasivo: number;
  totalPatrimonio: number;
  resultadoDelEjercicio: number;
}

export interface EstadoResultados {
  ingresos: SaldoCuenta[];
  gastos: SaldoCuenta[];
  totalIngresos: number;
  totalGastos: number;
  resultado: number;
}

export function calcularEstadoResultados(saldos: SaldoCuenta[]): EstadoResultados {
  const ingresos = saldos.filter((s) => s.cuenta.tipo === 'ingreso');
  const gastos = saldos.filter((s) => s.cuenta.tipo === 'gasto');
  const totalIngresos = ingresos.reduce((acc, s) => acc + s.saldo, 0);
  const totalGastos = gastos.reduce((acc, s) => acc + s.saldo, 0);
  return { ingresos, gastos, totalIngresos, totalGastos, resultado: totalIngresos - totalGastos };
}

export function calcularBalanceGeneral(saldos: SaldoCuenta[]): BalanceGeneral {
  const activos = saldos.filter((s) => s.cuenta.tipo === 'activo');
  const pasivos = saldos.filter((s) => s.cuenta.tipo === 'pasivo');
  const patrimonio = saldos.filter((s) => s.cuenta.tipo === 'patrimonio');
  const { resultado } = calcularEstadoResultados(saldos);
  const totalActivo = activos.reduce((acc, s) => acc + s.saldo, 0);
  const totalPasivo = pasivos.reduce((acc, s) => acc + s.saldo, 0);
  const totalPatrimonio = patrimonio.reduce((acc, s) => acc + s.saldo, 0) + resultado;
  return {
    activos,
    pasivos,
    patrimonio,
    totalActivo,
    totalPasivo,
    totalPatrimonio,
    resultadoDelEjercicio: resultado,
  };
}

export function formatearMonto(valor: number): string {
  return valor.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
