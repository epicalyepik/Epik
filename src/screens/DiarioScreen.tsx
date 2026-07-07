import React, { useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Asiento, Movimiento } from '../types/accounting';
import { generarId } from '../storage/db';
import { useAppData } from '../storage/AppDataContext';
import { asientoBalanceado, formatearMonto, totalDebe, totalHaber } from '../utils/accounting';
import SelectorCuenta from '../components/SelectorCuenta';

interface FilaMovimiento {
  key: string;
  cuentaId: string;
  debe: string;
  haber: string;
}

function filaVacia(): FilaMovimiento {
  return { key: generarId(), cuentaId: '', debe: '', haber: '' };
}

export default function DiarioScreen() {
  const { cuentas, asientos, agregarAsiento, eliminarAsiento } = useAppData();
  const [modalVisible, setModalVisible] = useState(false);
  const [descripcion, setDescripcion] = useState('');
  const [filas, setFilas] = useState<FilaMovimiento[]>([filaVacia(), filaVacia()]);

  const abrirModal = () => {
    setDescripcion('');
    setFilas([filaVacia(), filaVacia()]);
    setModalVisible(true);
  };

  const actualizarFila = (key: string, cambios: Partial<FilaMovimiento>) => {
    setFilas((prev) => prev.map((f) => (f.key === key ? { ...f, ...cambios } : f)));
  };

  const agregarFila = () => setFilas((prev) => [...prev, filaVacia()]);

  const quitarFila = (key: string) => setFilas((prev) => prev.filter((f) => f.key !== key));

  const debeTotal = filas.reduce((acc, f) => acc + (parseFloat(f.debe.replace(',', '.')) || 0), 0);
  const haberTotal = filas.reduce((acc, f) => acc + (parseFloat(f.haber.replace(',', '.')) || 0), 0);
  const diferencia = debeTotal - haberTotal;

  const guardarAsiento = () => {
    const movimientos: Movimiento[] = filas
      .filter((f) => f.cuentaId)
      .map((f) => ({
        cuentaId: f.cuentaId,
        debe: parseFloat(f.debe.replace(',', '.')) || 0,
        haber: parseFloat(f.haber.replace(',', '.')) || 0,
      }));

    if (movimientos.length < 2) {
      Alert.alert('Faltan movimientos', 'Un asiento necesita al menos dos cuentas.');
      return;
    }

    const nuevo: Asiento = {
      id: generarId(),
      fecha: new Date().toISOString(),
      descripcion: descripcion.trim() || 'Sin descripción',
      movimientos,
    };

    if (!asientoBalanceado(nuevo)) {
      Alert.alert(
        'El asiento no balancea',
        `Debe: ${formatearMonto(totalDebe(nuevo))}  ·  Haber: ${formatearMonto(totalHaber(nuevo))}\nLa suma del Debe tiene que ser igual a la suma del Haber.`
      );
      return;
    }

    agregarAsiento(nuevo);
    setModalVisible(false);
  };

  const confirmarEliminar = (asiento: Asiento) => {
    Alert.alert('Eliminar asiento', `¿Eliminar "${asiento.descripcion}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => eliminarAsiento(asiento.id) },
    ]);
  };

  const nombreCuenta = (id: string) => cuentas.find((c) => c.id === id)?.nombre ?? '(cuenta eliminada)';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.encabezado}>
        <Text style={styles.titulo}>Libro Diario</Text>
        <Pressable style={styles.botonNuevo} onPress={abrirModal}>
          <Text style={styles.botonNuevoTexto}>+ Nuevo asiento</Text>
        </Pressable>
      </View>

      <FlatList
        data={[...asientos].reverse()}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.vacio}>Todavía no cargaste ningún asiento.</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.tarjeta} onLongPress={() => confirmarEliminar(item)}>
            <View style={styles.tarjetaEncabezado}>
              <Text style={styles.tarjetaDescripcion}>{item.descripcion}</Text>
              <Text style={styles.tarjetaFecha}>{new Date(item.fecha).toLocaleDateString('es-AR')}</Text>
            </View>
            {item.movimientos.map((m, idx) => (
              <View key={idx} style={styles.movimientoFila}>
                <Text style={styles.movimientoCuenta} numberOfLines={1}>
                  {nombreCuenta(m.cuentaId)}
                </Text>
                <Text style={styles.movimientoMonto}>{m.debe > 0 ? formatearMonto(m.debe) : ''}</Text>
                <Text style={styles.movimientoMonto}>{m.haber > 0 ? formatearMonto(m.haber) : ''}</Text>
              </View>
            ))}
          </Pressable>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <SafeAreaView style={styles.container}>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text style={styles.titulo}>Nuevo asiento</Text>
            <TextInput
              style={styles.inputDescripcion}
              placeholder="Descripción del asiento"
              placeholderTextColor="#8a8f98"
              value={descripcion}
              onChangeText={setDescripcion}
            />

            <View style={styles.tablaEncabezado}>
              <Text style={[styles.tablaEncabezadoTexto, { flex: 1 }]}>Cuenta</Text>
              <Text style={styles.tablaEncabezadoTexto}>Debe</Text>
              <Text style={styles.tablaEncabezadoTexto}>Haber</Text>
              <View style={{ width: 28 }} />
            </View>

            {filas.map((fila) => (
              <View key={fila.key} style={styles.filaMovimiento}>
                <SelectorCuenta
                  cuentas={cuentas}
                  valor={fila.cuentaId}
                  onSeleccionar={(id) => actualizarFila(fila.key, { cuentaId: id })}
                />
                <TextInput
                  style={styles.inputMonto}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#8a8f98"
                  value={fila.debe}
                  onChangeText={(v) => actualizarFila(fila.key, { debe: v, haber: v ? '' : fila.haber })}
                />
                <TextInput
                  style={styles.inputMonto}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#8a8f98"
                  value={fila.haber}
                  onChangeText={(v) => actualizarFila(fila.key, { haber: v, debe: v ? '' : fila.debe })}
                />
                <Pressable onPress={() => quitarFila(fila.key)} style={styles.botonQuitar}>
                  <Text style={styles.botonQuitarTexto}>×</Text>
                </Pressable>
              </View>
            ))}

            <Pressable style={styles.botonAgregarFila} onPress={agregarFila}>
              <Text style={styles.botonAgregarFilaTexto}>+ Agregar línea</Text>
            </Pressable>

            <View style={styles.totales}>
              <Text style={styles.totalesTexto}>Debe: {formatearMonto(debeTotal)}</Text>
              <Text style={styles.totalesTexto}>Haber: {formatearMonto(haberTotal)}</Text>
              <Text style={[styles.totalesTexto, diferencia !== 0 && styles.totalesDesbalanceado]}>
                Dif: {formatearMonto(diferencia)}
              </Text>
            </View>

            <Pressable style={styles.botonGuardar} onPress={guardarAsiento}>
              <Text style={styles.botonNuevoTexto}>Guardar asiento</Text>
            </Pressable>
            <Pressable style={styles.botonCancelar} onPress={() => setModalVisible(false)}>
              <Text style={styles.botonCancelarTexto}>Cancelar</Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1115', paddingHorizontal: 16 },
  encabezado: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 12 },
  titulo: { fontSize: 22, fontWeight: '700', color: '#fff' },
  botonNuevo: { backgroundColor: '#3d6bff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  botonNuevoTexto: { color: '#fff', fontWeight: '700' },
  vacio: { color: '#6b7080', textAlign: 'center', marginTop: 32 },
  tarjeta: { backgroundColor: '#1b1e26', borderRadius: 12, padding: 14, marginBottom: 10 },
  tarjetaEncabezado: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  tarjetaDescripcion: { color: '#fff', fontWeight: '600', fontSize: 15, flexShrink: 1 },
  tarjetaFecha: { color: '#8a8f98', fontSize: 12 },
  movimientoFila: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  movimientoCuenta: { flex: 1, color: '#c4c8d1', fontSize: 13 },
  movimientoMonto: { width: 80, textAlign: 'right', color: '#c4c8d1', fontSize: 13 },
  inputDescripcion: {
    backgroundColor: '#1b1e26',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#fff',
    marginVertical: 12,
  },
  tablaEncabezado: { flexDirection: 'row', paddingHorizontal: 4, marginBottom: 6 },
  tablaEncabezadoTexto: { color: '#8a8f98', fontSize: 12, width: 80, textAlign: 'right' },
  filaMovimiento: { flexDirection: 'row', gap: 6, alignItems: 'center', marginBottom: 8 },
  inputMonto: {
    width: 80,
    backgroundColor: '#1b1e26',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 10,
    color: '#fff',
    textAlign: 'right',
  },
  botonQuitar: { width: 28, alignItems: 'center' },
  botonQuitarTexto: { color: '#8a8f98', fontSize: 20 },
  botonAgregarFila: { paddingVertical: 10, alignItems: 'center' },
  botonAgregarFilaTexto: { color: '#3d6bff', fontWeight: '600' },
  totales: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginVertical: 12 },
  totalesTexto: { color: '#c4c8d1', fontSize: 13 },
  totalesDesbalanceado: { color: '#ff5c5c', fontWeight: '700' },
  botonGuardar: { backgroundColor: '#3d6bff', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  botonCancelar: { alignItems: 'center', paddingVertical: 10, marginBottom: 24 },
  botonCancelarTexto: { color: '#8a8f98' },
});
