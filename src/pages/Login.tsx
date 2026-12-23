import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../supabase';

export default function Login({ mudarTela }: any) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [corMensagem, setCorMensagem] = useState('red');

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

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
    <SafeAreaView style={isMobile ? styles.fundoMobileContainer : styles.fundoDesktopContainer}>
      {/* Fundo original apenas no Desktop */}
      {!isMobile && (
        <Image
          source={require('../../assets/FundoTelaLogin.png')}
          style={styles.imagemFundo}
        />
      )}

      <KeyboardAvoidingView
        style={{ flex: 1, width: '100%' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={isMobile ? styles.fundoMobile : styles.fundo}
          keyboardShouldPersistTaps="handled"
        >
          {/* Topo verde curvo e Logo dentro do ScrollView para subirem juntos com o teclado */}
          {isMobile && (
            <>
              <View style={styles.topoVerdeMobile} />
              <View style={styles.logoWrapper}>
                <Image
                  source={require('../../assets/FincFinanceLogoCabecalho.png')}
                  style={styles.logo}
                  resizeMode="contain"
                />
              </View>
            </>
          )}

          {/* Caixa de login */}
          <View style={[styles.caixaLogin, isMobile && { marginTop: 20 }]}>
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
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fundoDesktopContainer: {
    flex: 1,
    width: '100%',
  },
  fundoMobileContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: '#eef1f4',
  },
  topoVerdeMobile: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 250,
    backgroundColor: '#00572d',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  logoWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: 55,
    marginBottom: 25,
    zIndex: 1,
  },
  logo: {
    width: '90%',
    maxWidth: 340,
    height: 85,
  },
  fundo: {
    flexGrow: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: '10%',
    paddingLeft: 20,
  },
  fundoMobile: {
    flexGrow: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 24,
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
    zIndex: 2,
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
