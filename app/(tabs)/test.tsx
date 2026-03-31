import { ThemedText } from '@/src/components/themed-text';
import { ThemedView } from '@/src/components/themed-view';
import React, { useState } from 'react';
import { Switch as RNSwitch, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

export default function TestScreen() {
  const [inputValue, setInputValue] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const [buttonPressed, setButtonPressed] = useState(false);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.content}>
          <ThemedText type="title" style={styles.title}>
            Gluestack UI Test Page
          </ThemedText>

          <ThemedText>
            Esta é uma página de exemplo. O pacote @gluestack-ui/themed precisa ser instalado para usar os componentes completos do Gluestack.
          </ThemedText>

          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Botão Básico</ThemedText>
            <TouchableOpacity style={styles.button} onPress={() => setButtonPressed(!buttonPressed)}>
              <ThemedText>Clique Aqui</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Input de Texto</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="Digite algo..."
              value={inputValue}
              onChangeText={setInputValue}
            />
            <ThemedText>Você digitou: {inputValue}</ThemedText>
          </ThemedView>

          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Switch</ThemedText>
            <ThemedView style={styles.switchContainer}>
              <ThemedText>Ativar</ThemedText>
              <RNSwitch
                value={isChecked}
                onValueChange={setIsChecked}
              />
              <ThemedText>{isChecked ? 'Ligado' : 'Desligado'}</ThemedText>
            </ThemedView>
          </ThemedView>

          <ThemedText style={styles.note}>
            Para usar componentes completos do Gluestack, execute: npm install @gluestack-ui/themed
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 10,
  },
  section: {
    gap: 10,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  note: {
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
  },
});
