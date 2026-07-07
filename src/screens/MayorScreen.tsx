import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppData } from '../storage/AppDataContext';
import { calcularSaldos, formatearMonto } from '../utils/accounting';
import SelectorCuenta from '../components/SelectorCuenta';

export default function MayorScreen() {
  const { cuentas, asientos } = useAppData();
  const [cuentaId, setCuentaId] = useState('');

  const saldos = useMemo(() => calcularSaldos(cuentas, asientos), [cuentas, asientos]);
  const saldoCuenta = saldos.find((s) => s.cuenta.id === cuentaId);

  const movimientos = useMemo(() => {
    if (!cuentaId) return [];
    let acumulado = 0;
    const filas: { fecha: string; descripcion: string; debe: number; haber: number; acumulado: number }[] = [];
    for (const asiento of asientos) {
      for (const mov of asiento.movimientos) {
        if (mov.cuentaId !== cuentaId) continue;
        const cuenta = cuentas.find((c) => c.id === cuentaId);
        const esDeudora = cuenta?.tipo === 'activo' || cuenta?.tipo === 'gasto';
        acumulado += esDeudora ? mov.debe - mov.haber : mov.haber - mov.debe;
        filas.push({
          fecha: asiento.fecha,
          descripcion: asiento.descripcion,
          debe: mov.debe,
          haber: mov.haber,
          acumulado,
        });
      }
    }
    return filas;
  }, [asientos, cuentaId, cuentas]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.titulo}>Libro Mayor</Text>

      <View style={styles.selector}>
        <SelectorCuenta cuentas={cuentas} valor={cuentaId} onSeleccionar={setCuentaId} />
      </View>

      {saldoCuenta && (
        <View style={styles.resumen}>
          <Text style={styles.resumenTexto}>Saldo actual</Text>
          <Text style={styles.resumenMonto}>{formatearMonto(saldoCuenta.saldo)}</Text>
        </View>
      )}

      <FlatList
        data={movimientos}
        keyExtractor={(_, idx) => String(idx)}
        ListEmptyComponent={
          <Text style={styles.vacio}>
            {cuentaId ? 'Esta cuenta no tiene movimientos.' : 'Elegí una cuenta para ver sus movimientos.'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.fila}>
            <View style={styles.filaEncabezado}>
              <Text style={styles.filaDescripcion} numberOfLines={1}>
                {item.descripcion}
              </Text>
              <Text style={styles.filaFecha}>{new Date(item.fecha).toLocaleDateString('es-AR')}</Text>
            </View>
            <View style={styles.filaMontos}>
              <Text style={styles.filaMonto}>D: {item.debe > 0 ? formatearMonto(item.debe) : '-'}</Text>
              <Text style={styles.filaMonto}>H: {item.haber > 0 ? formatearMonto(item.haber) : '-'}</Text>
              <Text style={styles.filaAcumulado}>{formatearMonto(item.acumulado)}</Text>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1115', paddingHorizontal: 16 },
  titulo: { fontSize: 22, fontWeight: '700', color: '#fff', marginTop: 8, marginBottom: 12 },
  selector: { marginBottom: 12 },
  resumen: {
    backgroundColor: '#1b1e26',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  resumenTexto: { color: '#8a8f98' },
  resumenMonto: { color: '#fff', fontSize: 18, fontWeight: '700' },
  vacio: { color: '#6b7080', textAlign: 'center', marginTop: 32 },
  fila: { backgroundColor: '#1b1e26', borderRadius: 12, padding: 14, marginBottom: 8 },
  filaEncabezado: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  filaDescripcion: { color: '#fff', fontSize: 14, flexShrink: 1 },
  filaFecha: { color: '#8a8f98', fontSize: 12 },
  filaMontos: { flexDirection: 'row', justifyContent: 'space-between' },
  filaMonto: { color: '#c4c8d1', fontSize: 13 },
  filaAcumulado: { color: '#3d6bff', fontSize: 13, fontWeight: '700' },
});
