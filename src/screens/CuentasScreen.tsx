import React, { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Cuenta, TipoCuenta } from '../types/accounting';
import { generarId } from '../storage/db';
import { useAppData } from '../storage/AppDataContext';

const TIPOS: { valor: TipoCuenta; etiqueta: string }[] = [
  { valor: 'activo', etiqueta: 'Activo' },
  { valor: 'pasivo', etiqueta: 'Pasivo' },
  { valor: 'patrimonio', etiqueta: 'Patrimonio' },
  { valor: 'ingreso', etiqueta: 'Ingreso' },
  { valor: 'gasto', etiqueta: 'Gasto' },
];

export default function CuentasScreen() {
  const { cuentas, agregarCuenta, eliminarCuenta } = useAppData();
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState<TipoCuenta>('activo');

  const crearCuenta = () => {
    if (!nombre.trim()) {
      Alert.alert('Falta el nombre', 'Ingresá un nombre para la cuenta.');
      return;
    }
    const nueva: Cuenta = {
      id: generarId(),
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      tipo,
      activa: true,
    };
    agregarCuenta(nueva);
    setCodigo('');
    setNombre('');
  };

  const confirmarEliminar = (cuenta: Cuenta) => {
    Alert.alert('Eliminar cuenta', `¿Eliminar "${cuenta.nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => eliminarCuenta(cuenta.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.titulo}>Plan de Cuentas</Text>

      <View style={styles.formulario}>
        <TextInput
          style={styles.inputCodigo}
          placeholder="Cód."
          placeholderTextColor="#8a8f98"
          value={codigo}
          onChangeText={setCodigo}
        />
        <TextInput
          style={styles.inputNombre}
          placeholder="Nombre de la cuenta"
          placeholderTextColor="#8a8f98"
          value={nombre}
          onChangeText={setNombre}
        />
      </View>

      <View style={styles.tipos}>
        {TIPOS.map((t) => (
          <Pressable
            key={t.valor}
            onPress={() => setTipo(t.valor)}
            style={[styles.chip, tipo === t.valor && styles.chipActivo]}
          >
            <Text style={[styles.chipTexto, tipo === t.valor && styles.chipTextoActivo]}>{t.etiqueta}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.botonAgregar} onPress={crearCuenta}>
        <Text style={styles.botonAgregarTexto}>+ Agregar cuenta</Text>
      </Pressable>

      <FlatList
        style={styles.lista}
        data={cuentas}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.vacio}>Todavía no cargaste ninguna cuenta.</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.fila} onLongPress={() => confirmarEliminar(item)}>
            <View style={styles.filaInfo}>
              <Text style={styles.filaNombre}>
                {item.codigo ? `${item.codigo} · ` : ''}
                {item.nombre}
              </Text>
              <Text style={styles.filaTipo}>{TIPOS.find((t) => t.valor === item.tipo)?.etiqueta}</Text>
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
  formulario: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  inputCodigo: {
    width: 64,
    backgroundColor: '#1b1e26',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    color: '#fff',
  },
  inputNombre: {
    flex: 1,
    backgroundColor: '#1b1e26',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#fff',
  },
  tipos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#1b1e26' },
  chipActivo: { backgroundColor: '#3d6bff' },
  chipTexto: { color: '#9aa0ac', fontSize: 13 },
  chipTextoActivo: { color: '#fff', fontWeight: '600' },
  botonAgregar: {
    backgroundColor: '#3d6bff',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  botonAgregarTexto: { color: '#fff', fontWeight: '700' },
  lista: { flex: 1 },
  vacio: { color: '#6b7080', textAlign: 'center', marginTop: 32 },
  fila: {
    backgroundColor: '#1b1e26',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  filaInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  filaNombre: { color: '#fff', fontSize: 15, fontWeight: '600', flexShrink: 1 },
  filaTipo: { color: '#8a8f98', fontSize: 12, textTransform: 'uppercase' },
});
