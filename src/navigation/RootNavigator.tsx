import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DiarioScreen from '../screens/DiarioScreen';
import CuentasScreen from '../screens/CuentasScreen';
import MayorScreen from '../screens/MayorScreen';
import EstadosScreen from '../screens/EstadosScreen';

const Tab = createBottomTabNavigator();

const tema = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: '#0f1115', card: '#15171d', border: '#22252e' },
};

export default function RootNavigator() {
  return (
    <NavigationContainer theme={tema}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#3d6bff',
          tabBarInactiveTintColor: '#8a8f98',
          tabBarStyle: { backgroundColor: '#15171d', borderTopColor: '#22252e' },
        }}
      >
        <Tab.Screen name="Diario" component={DiarioScreen} />
        <Tab.Screen name="Cuentas" component={CuentasScreen} />
        <Tab.Screen name="Mayor" component={MayorScreen} />
        <Tab.Screen name="Estados" component={EstadosScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
