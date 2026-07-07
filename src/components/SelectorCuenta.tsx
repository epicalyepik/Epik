import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Cuenta } from '../types/accounting';

interface Props {
  cuentas: Cuenta[];
  valor: string;
  onSeleccionar: (cuentaId: string) => void;
}

export default function SelectorCuenta({ cuentas, valor, onSeleccionar }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const cuentaSeleccionada = cuentas.find((c) => c.id === valor);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return cuentas;
    return cuentas.filter(
      (c) => c.nombre.toLowerCase().includes(q) || c.codigo.toLowerCase().includes(q)
    );
  }, [cuentas, busqueda]);

  return (
    <>
      <Pressable style={styles.campo} onPress={() => setAbierto(true)}>
        <Text style={cuentaSeleccionada ? styles.textoValor : styles.textoPlaceholder} numberOfLines={1}>
          {cuentaSeleccionada ? cuentaSeleccionada.nombre : 'Elegir cuenta'}
        </Text>
      </Pressable>

      <Modal visible={abierto} animationType="slide" transparent onRequestClose={() => setAbierto(false)}>
        <View style={styles.overlay}>
          <View style={styles.hoja}>
            <Text style={styles.tituloHoja}>Elegir cuenta</Text>
            <TextInput
              style={styles.buscador}
              placeholder="Buscar..."
              placeholderTextColor="#8a8f98"
              value={busqueda}
              onChangeText={setBusqueda}
              autoFocus
            />
            <FlatList
              data={filtradas}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={<Text style={styles.vacio}>Sin cuentas que coincidan.</Text>}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.opcion}
                  onPress={() => {
                    onSeleccionar(item.id);
                    setBusqueda('');
                    setAbierto(false);
                  }}
                >
                  <Text style={styles.opcionTexto}>
                    {item.codigo ? `${item.codigo} · ` : ''}
                    {item.nombre}
                  </Text>
                </Pressable>
              )}
            />
            <Pressable style={styles.cerrar} onPress={() => setAbierto(false)}>
              <Text style={styles.cerrarTexto}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  campo: {
    flex: 1,
    backgroundColor: '#1b1e26',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textoValor: { color: '#fff' },
  textoPlaceholder: { color: '#8a8f98' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  hoja: { backgroundColor: '#15171d', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 16, maxHeight: '75%' },
  tituloHoja: { color: '#fff', fontSize: 17, fontWeight: '700', marginBottom: 10 },
  buscador: {
    backgroundColor: '#1b1e26',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#fff',
    marginBottom: 8,
  },
  vacio: { color: '#6b7080', textAlign: 'center', marginVertical: 20 },
  opcion: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#2a2d35' },
  opcionTexto: { color: '#fff', fontSize: 15 },
  cerrar: { marginTop: 12, alignItems: 'center', paddingVertical: 10 },
  cerrarTexto: { color: '#3d6bff', fontWeight: '600' },
});
