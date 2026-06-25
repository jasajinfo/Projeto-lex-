import React, { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../services/api';

export default function Clientes({ navigation }) {
  const [busca, setBusca] = useState('');
  const [clientes, setClientes] = useState([]);
  const [aberto, setAberto] = useState({});
  const [carregando, setCarregando] = useState(false);

  const carregarClientes = useCallback(async () => {
    try {
      setCarregando(true);
      const dados = await api.listarClientes(busca);
      setClientes(Array.isArray(dados) ? dados : []);
    } catch (error) {
      Alert.alert('Erro', error.message || 'Não foi possível carregar os clientes.');
    } finally {
      setCarregando(false);
    }
  }, [busca]);

  useFocusEffect(useCallback(() => { carregarClientes(); }, [carregarClientes]));

  async function excluirCliente(cliente) {
    Alert.alert('Confirmar', `Deseja excluir ${cliente.nome}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir', style: 'destructive', onPress: async () => {
          try {
            await api.excluirCliente(cliente.id);
            carregarClientes();
          } catch (error) {
            Alert.alert('Erro', error.message || 'Não foi possível excluir o cliente.');
          }
        }
      }
    ]);
  }

  function toggleItem(id) {
    setAberto((atual) => ({ ...atual, [id]: !atual[id] }));
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.headerTitle}>Clientes</Text></View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.searchBox}>
          <TextInput style={styles.input} placeholder="Pesquisar" value={busca} onChangeText={setBusca} onSubmitEditing={carregarClientes} />
          <TouchableOpacity onPress={carregarClientes}><Text style={styles.searchIcon}>⌕</Text></TouchableOpacity>
        </View>

        {carregando && <ActivityIndicator />}
        {!carregando && clientes.length === 0 && <Text style={styles.empty}>Nenhum cliente encontrado.</Text>}

        {clientes.map((cliente) => (
          <View key={cliente.id || cliente.cpf}>
            <TouchableOpacity style={styles.item} onPress={() => toggleItem(cliente.id)}>
              <Text style={styles.itemText}>{cliente.nome}</Text>
              <Text style={styles.arrow}>{aberto[cliente.id] ? '▴' : '▾'}</Text>
            </TouchableOpacity>
            {aberto[cliente.id] && (
              <View style={styles.detailsBox}>
                <Text style={styles.detailSmall}>{cliente.nacionalidade} | {cliente.identidade} | {cliente.orgaoExpedidor} | CPF {cliente.cpf} | {cliente.estadoCivil}</Text>
                <Text style={styles.detailText}>{cliente.email}</Text>
                <Text style={styles.detailText}>{cliente.telefone}</Text>
                <Text style={styles.detailText}>{cliente.logradouro}, {cliente.numero} {cliente.complemento} - {cliente.cidade}/{cliente.uf}</Text>
                <Text style={styles.detailText}>CEP: {cliente.cep}</Text>
                <View style={styles.buttonRow}>
                  <TouchableOpacity style={styles.smallButton} onPress={() => navigation.navigate('FormularioCliente', { cliente })}>
                    <Text style={styles.smallButtonText}>Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.smallButton} onPress={() => excluirCliente(cliente)}>
                    <Text style={styles.smallButtonText}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        ))}

        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('FormularioCliente')}>
          <Text style={styles.addButtonText}>Cadastrar novo cliente</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F4F4' },
  header: { backgroundColor: '#0B3A63', paddingVertical: 18, paddingHorizontal: 16 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  content: { padding: 14, paddingBottom: 30 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#D4D8DD', borderRadius: 8, marginBottom: 18, paddingHorizontal: 12 },
  input: { flex: 1, height: 48, fontSize: 16 },
  searchIcon: { fontSize: 24, color: '#666' },
  empty: { textAlign: 'center', color: '#666', marginVertical: 18 },
  item: { borderBottomWidth: 1, borderBottomColor: '#CFCFCF', paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemText: { fontSize: 18, color: '#233A56' },
  arrow: { fontSize: 18, color: '#222' },
  detailsBox: { paddingTop: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#CFCFCF' },
  detailSmall: { fontSize: 13, color: '#777', marginBottom: 4 },
  detailText: { fontSize: 15, color: '#555', marginBottom: 2 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  smallButton: { borderWidth: 1.5, borderColor: '#6C8AA5', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 14, width: '48%', alignItems: 'center', backgroundColor: '#F8FAFC' },
  smallButtonText: { color: '#4A6780', fontSize: 15, fontWeight: '600' },
  addButton: { backgroundColor: '#0B3A63', borderRadius: 8, paddingVertical: 16, alignItems: 'center', marginTop: 22 },
  addButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
