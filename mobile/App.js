import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProviders } from './src/contexts';
import { AppNavigator } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProviders>
        <StatusBar style="light" />
        <AppNavigator />
      </AppProviders>
    </SafeAreaProvider>
  );
}
