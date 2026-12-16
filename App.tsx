import React, { useState, useEffect } from 'react';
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

  if (tela === 'login') {
    return <Login mudarTela={setTela} />;
  }

  if (tela === 'criarConta') {
    return <CriarConta mudarTela={setTela} />;
  }

  if (tela === 'home') {
    return <Home mudarTela={setTela} />;
  }

  return null;
}
