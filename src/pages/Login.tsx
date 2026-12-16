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

export default function Login({ mudarTela }: any) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [corMensagem, setCorMensagem] = useState('red');

  async function fazerLogin() {
    // tenta fazer login no supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: senha,
    });

    if (error) {
      setMensagem('E-mail ou senha inválidos!');
      setCorMensagem('red');
    } else {
      setMensagem('Login realizado!');
      setCorMensagem('green');
      console.log('Usuário logado:', data.user);
      mudarTela('home');
    }
  }

  return (
    <View style={styles.fundo}>
      <Image
        source={require('../../assets/FundoTelaLogin.png')}
        style={styles.imagemFundo}
      />

      {/* Caixa de login */}
      <View style={styles.caixaLogin}>
        <Text style={styles.titulo}>Acesse sua conta</Text>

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
          style={[styles.input, { marginBottom: 4 }]}
          placeholder="Digite sua senha"
          placeholderTextColor="#9f9f9f"
          secureTextEntry={true}
          value={senha}
          onChangeText={setSenha}
        />

        <Text style={styles.esqueciSenha}>Esqueci minha senha</Text>

        <TouchableOpacity style={styles.botaoEntrar} onPress={fazerLogin}>
          <Text style={styles.textoBotao}>Entrar</Text>
        </TouchableOpacity>

        {mensagem !== '' && (
          <Text style={[styles.mensagem, { color: corMensagem }]}>
            {mensagem}
          </Text>
        )}

        <Text style={styles.criarConta}>
          Ainda não possui uma conta?{' '}
          <Text style={styles.link} onPress={() => mudarTela('criarConta')}>
            Faça o cadastro!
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
    width: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: '10%',
    paddingLeft: 20,
  },
  imagemFundo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    objectFit: 'fill',
  },
  caixaLogin: {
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
    marginBottom: 16,
    color: '#000',
  },
  esqueciSenha: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#9f9f9f',
    marginBottom: 20,
  },
  botaoEntrar: {
    backgroundColor: '#00572d',
    borderRadius: 5,
    padding: 10,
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
  criarConta: {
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
