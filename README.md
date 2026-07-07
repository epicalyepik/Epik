# Epik — Libro Diario Contable

App móvil (React Native + Expo) para llevar un libro diario contable con
partida doble: cuentas, asientos con Debe/Haber, libro mayor y estados
contables. Todos los datos se guardan localmente en el dispositivo
(AsyncStorage), sin backend.

## Cómo correrla en tu teléfono

1. Instalá la app **Expo Go** desde Play Store / App Store.
2. En este proyecto corré:

   ```bash
   npm install
   npm start
   ```

3. Escaneá el código QR que aparece en la terminal con la app Expo Go
   (Android) o con la cámara (iOS).

## Estructura

- `src/types` — tipos de datos (Cuenta, Asiento, Movimiento).
- `src/storage` — persistencia local (AsyncStorage) y contexto de datos de la app.
- `src/utils/accounting.ts` — cálculo de saldos, balance general y estado de resultados.
- `src/screens` — pantallas: Libro Diario, Plan de Cuentas, Libro Mayor, Estados Contables.
- `src/navigation` — navegación por tabs.

## Funcionalidad

- **Plan de Cuentas**: alta de cuentas por tipo (Activo, Pasivo, Patrimonio, Ingreso, Gasto).
- **Libro Diario**: carga de asientos con múltiples líneas Debe/Haber; no deja
  guardar un asiento que no balancea (Debe ≠ Haber).
- **Libro Mayor**: movimientos y saldo acumulado por cuenta.
- **Estados Contables**: Estado de Resultados y Balance General, con un modo
  "Simple" (solo saldos) y un modo "Detallado" (columnas de Debe/Haber por cuenta).
