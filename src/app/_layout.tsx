import '../global.css';

import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { colors } from '@/constants/theme';
import { getDatabase } from '@/database/client';
import { useFinanceStore } from '@/store/useFinanceStore';

// A splash fica visível até o banco abrir, as migrations rodarem e o store carregar os dados.
SplashScreen.preventAutoHideAsync();

type DatabaseStatus = 'loading' | 'ready' | 'error';

export default function RootLayout() {
  const [status, setStatus] = useState<DatabaseStatus>('loading');

  const openDatabase = useCallback(() => {
    getDatabase()
      .then(() => useFinanceStore.getState().load())
      .then(() => setStatus('ready'))
      .catch((error: unknown) => {
        console.error('Falha ao carregar os dados', error);
        setStatus('error');
      })
      .finally(() => SplashScreen.hideAsync());
  }, []);

  useEffect(openDatabase, [openDatabase]);

  const retry = () => {
    setStatus('loading');
    openDatabase();
  };

  if (status === 'loading') return null;

  return (
    <>
      <StatusBar style="dark" />
      {status === 'error' ? (
        <EmptyState title="Não foi possível carregar os dados">
          <Pressable onPress={retry} accessibilityRole="button">
            <Text className="font-semibold text-brand">Tentar novamente</Text>
          </Pressable>
        </EmptyState>
      ) : (
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="transacao/nova"
            options={{ title: 'Nova Movimentação', presentation: 'modal' }}
          />
          <Stack.Screen name="transacao/[id]" options={{ title: 'Detalhes da Transação' }} />
          <Stack.Screen
            name="transacao/editar/[id]"
            options={{ title: 'Editar Movimentação', presentation: 'modal' }}
          />
          <Stack.Screen name="categorias/index" options={{ title: 'Categorias' }} />
          <Stack.Screen
            name="categorias/nova"
            options={{ title: 'Nova Categoria', presentation: 'modal' }}
          />
          <Stack.Screen
            name="categorias/editar/[id]"
            options={{ title: 'Editar Categoria', presentation: 'modal' }}
          />
          <Stack.Screen name="meta/nova" options={{ title: 'Nova Meta', presentation: 'modal' }} />
          <Stack.Screen
            name="meta/editar/[id]"
            options={{ title: 'Editar Meta', presentation: 'modal' }}
          />
          <Stack.Screen name="+not-found" options={{ title: 'Página não encontrada' }} />
        </Stack>
      )}
    </>
  );
}
