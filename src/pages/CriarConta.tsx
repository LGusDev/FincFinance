import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { supabase } from '../supabase';

export default function CriarConta({ mudarTela }: any) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [corMensagem, setCorMensagem] = useState('red');

  async function cadastrarUsuario() {
    if (!nome.trim()) {
      setMensagem('Digite seu primeiro nome!');
      setCorMensagem('red');
      return;
    }

    // tenta criar a conta no supabase salvando o primeiro nome
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: senha,
      options: {
        data: {
          primeiro_nome: nome.trim(),
        },
      },
    });

    if (error) {
      setMensagem('Erro ao criar conta: ' + error.message);
      setCorMensagem('red');
    } else {
      setMensagem('Conta criada com sucesso!');
      setCorMensagem('green');
      console.log('Usuário criado:', data.user);
      setTimeout(() => {
        mudarTela('login');
      }, 1500);
    }
  }

  return (
    <View style={styles.fundo}>
      <Image
        source={require('../../assets/FincFinanceLogo.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Caixa de cadastro */}
      <View style={styles.caixaCadastro}>
        <Text style={styles.titulo}>Crie sua conta</Text>

        <Text style={styles.label}>
          Primeiro nome <Text style={styles.asterisco}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Digite seu primeiro nome"
          placeholderTextColor="#9f9f9f"
          value={nome}
          onChangeText={setNome}
        />

        <Text style={styles.label}>
          E-mail <Text style={styles.asterisco}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Digite o seu e-mail"
          placeholderTextColor="#9f9f9f"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>
          Senha <Text style={styles.asterisco}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Digite sua senha"
          placeholderTextColor="#9f9f9f"
          secureTextEntry={true}
          value={senha}
          onChangeText={setSenha}
        />

        <TouchableOpacity style={styles.botaoCriar} onPress={cadastrarUsuario}>
          <Text style={styles.textoBotao}>Criar conta</Text>
        </TouchableOpacity>

        {mensagem !== '' && (
          <Text style={[styles.mensagem, { color: corMensagem }]}>
            {mensagem}
          </Text>
        )}

        <Text style={styles.fazerLogin}>
          Já tem uma conta?{' '}
          <Text style={styles.link} onPress={() => mudarTela('login')}>
            Faça login!
          </Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    minHeight: '100vh' as any,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logo: {
    width: 320,
    height: 110,
    marginBottom: 20,
  },
  caixaCadastro: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#f4f2f2',
    borderRadius: 20,
    paddingVertical: 35,
    paddingHorizontal: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  titulo: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#00572d',
    textAlign: 'center',
    marginBottom: 24,
  },
  label: {
    fontWeight: 'bold',
    fontSize: 13,
    marginBottom: 4,
    color: '#000',
  },
  asterisco: {
    color: '#00572d',
  },
  input: {
    backgroundColor: '#c8d1d9',
    borderRadius: 5,
    padding: 10,
    marginBottom: 18,
    color: '#000',
  },
  botaoCriar: {
    backgroundColor: '#00572d',
    borderRadius: 5,
    padding: 10,
    marginTop: 14,
    alignItems: 'center',
  },
  textoBotao: {
    color: '#f2f2f2',
    fontWeight: 'bold',
    fontSize: 14,
  },
  mensagem: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
  fazerLogin: {
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
    color: '#606060',
  },
  link: {
    color: '#00572d',
  },
});
