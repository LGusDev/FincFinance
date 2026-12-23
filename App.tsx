import React, { useState, useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { supabase } from './src/supabase';
import Login from './src/pages/Login';
import CriarConta from './src/pages/CriarConta';
import Home from './src/pages/Home';

export default function App() {
  const [tela, setTela] = useState('login');

  useEffect(() => {
    // Verifica se o usuário já está logado ao abrir ou recarregar a página
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setTela('home');
      }
    });
  }, []);

  return (
    <SafeAreaProvider>
      {tela === 'login' && <Login mudarTela={setTela} />}
      {tela === 'criarConta' && <CriarConta mudarTela={setTela} />}
      {tela === 'home' && <Home mudarTela={setTela} />}
    </SafeAreaProvider>
  );
}
