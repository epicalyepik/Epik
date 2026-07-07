import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppData } from '../storage/AppDataContext';
import {
  calcularBalanceGeneral,
  calcularEstadoResultados,
  calcularSaldos,
  formatearMonto,
  SaldoCuenta,
} from '../utils/accounting';

type Modo = 'simple' | 'detallado';

function Fila({ saldo, mostrarMovimientos }: { saldo: SaldoCuenta; mostrarMovimientos: boolean }) {
  return (
    <View style={styles.fila}>
      <Text style={styles.filaNombre} numberOfLines={1}>
        {saldo.cuenta.codigo ? `${saldo.cuenta.codigo} · ` : ''}
        {saldo.cuenta.nombre}
      </Text>
      {mostrarMovimientos && (
        <>
          <Text style={styles.filaColumna}>{formatearMonto(saldo.debe)}</Text>
          <Text style={styles.filaColumna}>{formatearMonto(saldo.haber)}</Text>
        </>
      )}
      <Text style={styles.filaSaldo}>{formatearMonto(saldo.saldo)}</Text>
    </View>
  );
}

export default function EstadosScreen() {
  const { cuentas, asientos } = useAppData();
  const [modo, setModo] = useState<Modo>('simple');

  const saldos = useMemo(() => calcularSaldos(cuentas, asientos), [cuentas, asientos]);
  const balance = useMemo(() => calcularBalanceGeneral(saldos), [saldos]);
  const resultados = useMemo(() => calcularEstadoResultados(saldos), [saldos]);

  const detallado = modo === 'detallado';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Estados Contables</Text>
        <View style={styles.selectorModo}>
          <Pressable
            style={[styles.chipModo, modo === 'simple' && styles.chipModoActivo]}
            onPress={() => setModo('simple')}
          >
            <Text style={[styles.chipModoTexto, modo === 'simple' && styles.chipModoTextoActivo]}>Simple</Text>
          </Pressable>
          <Pressable
            style={[styles.chipModo, modo === 'detallado' && styles.chipModoActivo]}
            onPress={() => setModo('detallado')}
          >
            <Text style={[styles.chipModoTexto, modo === 'detallado' && styles.chipModoTextoActivo]}>
              Detallado
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <Text style={styles.seccionTitulo}>Estado de Resultados</Text>
        {detallado && (
          <View style={styles.encabezadoTabla}>
            <Text style={styles.encabezadoTablaTexto}>Cuenta</Text>
            <Text style={styles.encabezadoTablaColumna}>Debe</Text>
            <Text style={styles.encabezadoTablaColumna}>Haber</Text>
            <Text style={styles.encabezadoTablaColumna}>Saldo</Text>
          </View>
        )}
        <Text style={styles.subTitulo}>Ingresos</Text>
        {resultados.ingresos.map((s) => (
          <Fila key={s.cuenta.id} saldo={s} mostrarMovimientos={detallado} />
        ))}
        <Text style={styles.subTitulo}>Gastos</Text>
        {resultados.gastos.map((s) => (
          <Fila key={s.cuenta.id} saldo={s} mostrarMovimientos={detallado} />
        ))}
        <View style={styles.totalFila}>
          <Text style={styles.totalTexto}>Resultado del ejercicio</Text>
          <Text
            style={[styles.totalMonto, resultados.resultado < 0 && styles.totalNegativo]}
          >
            {formatearMonto(resultados.resultado)}
          </Text>
        </View>

        <Text style={styles.seccionTitulo}>Balance General</Text>
        {detallado && (
          <View style={styles.encabezadoTabla}>
            <Text style={styles.encabezadoTablaTexto}>Cuenta</Text>
            <Text style={styles.encabezadoTablaColumna}>Debe</Text>
            <Text style={styles.encabezadoTablaColumna}>Haber</Text>
            <Text style={styles.encabezadoTablaColumna}>Saldo</Text>
          </View>
        )}
        <Text style={styles.subTitulo}>Activo</Text>
        {balance.activos.map((s) => (
          <Fila key={s.cuenta.id} saldo={s} mostrarMovimientos={detallado} />
        ))}
        <View style={styles.totalFila}>
          <Text style={styles.totalTexto}>Total Activo</Text>
          <Text style={styles.totalMonto}>{formatearMonto(balance.totalActivo)}</Text>
        </View>

        <Text style={styles.subTitulo}>Pasivo</Text>
        {balance.pasivos.map((s) => (
          <Fila key={s.cuenta.id} saldo={s} mostrarMovimientos={detallado} />
        ))}
        <View style={styles.totalFila}>
          <Text style={styles.totalTexto}>Total Pasivo</Text>
          <Text style={styles.totalMonto}>{formatearMonto(balance.totalPasivo)}</Text>
        </View>

        <Text style={styles.subTitulo}>Patrimonio Neto</Text>
        {balance.patrimonio.map((s) => (
          <Fila key={s.cuenta.id} saldo={s} mostrarMovimientos={detallado} />
        ))}
        <View style={styles.fila}>
          <Text style={styles.filaNombre}>Resultado del ejercicio</Text>
          <Text style={styles.filaSaldo}>{formatearMonto(balance.resultadoDelEjercicio)}</Text>
        </View>
        <View style={styles.totalFila}>
          <Text style={styles.totalTexto}>Total Patrimonio Neto</Text>
          <Text style={styles.totalMonto}>{formatearMonto(balance.totalPatrimonio)}</Text>
        </View>

        <View style={styles.verificacion}>
          <Text style={styles.verificacionTexto}>Activo = Pasivo + Patrimonio</Text>
          <Text
            style={[
              styles.verificacionMonto,
              Math.abs(balance.totalActivo - (balance.totalPasivo + balance.totalPatrimonio)) > 0.005 &&
                styles.totalNegativo,
            ]}
          >
            {formatearMonto(balance.totalActivo)} = {formatearMonto(balance.totalPasivo + balance.totalPatrimonio)}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1115', paddingHorizontal: 16 },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 8 },
  titulo: { fontSize: 22, fontWeight: '700', color: '#fff' },
  selectorModo: { flexDirection: 'row', backgroundColor: '#1b1e26', borderRadius: 10, padding: 3 },
  chipModo: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  chipModoActivo: { backgroundColor: '#3d6bff' },
  chipModoTexto: { color: '#8a8f98', fontSize: 12, fontWeight: '600' },
  chipModoTextoActivo: { color: '#fff' },
  seccionTitulo: { color: '#fff', fontSize: 18, fontWeight: '700', marginTop: 18, marginBottom: 6 },
  subTitulo: { color: '#8a8f98', fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 4, textTransform: 'uppercase' },
  encabezadoTabla: { flexDirection: 'row', paddingHorizontal: 2, marginBottom: 2 },
  encabezadoTablaTexto: { flex: 1, color: '#6b7080', fontSize: 11 },
  encabezadoTablaColumna: { width: 78, textAlign: 'right', color: '#6b7080', fontSize: 11 },
  fila: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#22252e' },
  filaNombre: { flex: 1, color: '#e4e6eb', fontSize: 14 },
  filaColumna: { width: 78, textAlign: 'right', color: '#9aa0ac', fontSize: 13 },
  filaSaldo: { width: 78, textAlign: 'right', color: '#fff', fontSize: 13, fontWeight: '600' },
  totalFila: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, marginTop: 4, borderTopWidth: 1, borderTopColor: '#2a2d35' },
  totalTexto: { color: '#fff', fontWeight: '700' },
  totalMonto: { color: '#fff', fontWeight: '700' },
  totalNegativo: { color: '#ff5c5c' },
  verificacion: { marginTop: 18, marginBottom: 20, alignItems: 'center', backgroundColor: '#1b1e26', borderRadius: 12, padding: 14 },
  verificacionTexto: { color: '#8a8f98', fontSize: 12, marginBottom: 4 },
  verificacionMonto: { color: '#3ddc84', fontWeight: '700', fontSize: 15 },
});
