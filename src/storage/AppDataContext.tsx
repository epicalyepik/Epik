import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Asiento, Cuenta } from '../types/accounting';
import { cargarAsientos, cargarCuentas, guardarAsientos, guardarCuentas } from './db';

interface AppDataContextValue {
  cuentas: Cuenta[];
  asientos: Asiento[];
  cargando: boolean;
  agregarCuenta: (cuenta: Cuenta) => Promise<void>;
  actualizarCuenta: (cuenta: Cuenta) => Promise<void>;
  eliminarCuenta: (id: string) => Promise<void>;
  agregarAsiento: (asiento: Asiento) => Promise<void>;
  eliminarAsiento: (id: string) => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [asientos, setAsientos] = useState<Asiento[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      const [c, a] = await Promise.all([cargarCuentas(), cargarAsientos()]);
      setCuentas(c);
      setAsientos(a);
      setCargando(false);
    })();
  }, []);

  const agregarCuenta = useCallback(async (cuenta: Cuenta) => {
    setCuentas((prev) => {
      const next = [...prev, cuenta];
      guardarCuentas(next);
      return next;
    });
  }, []);

  const actualizarCuenta = useCallback(async (cuenta: Cuenta) => {
    setCuentas((prev) => {
      const next = prev.map((c) => (c.id === cuenta.id ? cuenta : c));
      guardarCuentas(next);
      return next;
    });
  }, []);

  const eliminarCuenta = useCallback(async (id: string) => {
    setCuentas((prev) => {
      const next = prev.filter((c) => c.id !== id);
      guardarCuentas(next);
      return next;
    });
  }, []);

  const agregarAsiento = useCallback(async (asiento: Asiento) => {
    setAsientos((prev) => {
      const next = [...prev, asiento];
      guardarAsientos(next);
      return next;
    });
  }, []);

  const eliminarAsiento = useCallback(async (id: string) => {
    setAsientos((prev) => {
      const next = prev.filter((a) => a.id !== id);
      guardarAsientos(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      cuentas,
      asientos,
      cargando,
      agregarCuenta,
      actualizarCuenta,
      eliminarCuenta,
      agregarAsiento,
      eliminarAsiento,
    }),
    [cuentas, asientos, cargando, agregarCuenta, actualizarCuenta, eliminarCuenta, agregarAsiento, eliminarAsiento]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData debe usarse dentro de AppDataProvider');
  return ctx;
}
