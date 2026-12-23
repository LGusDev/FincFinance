# FincFinance

![Status do Projeto](https://shields.io)
![React Native](https://shields.io)
![Expo](https://shields.io)
![TypeScript](https://shields.io)
![Supabase](https://shields.io)

> Aplicação multiplataforma (Web e Mobile) desenvolvida com **React Native (Expo)** e **TypeScript** para gestão financeira pessoal, oferecendo controle de entradas e saídas mensais, acompanhamento de saldo acumulado, gráficos interativos, interface responsiva adaptada para dispositivos móveis e armazenamento seguro em nuvem com **Supabase**.

---

## 📋 Sobre o Projeto

O **FincFinance** nasceu com o objetivo de tornar o controle financeiro pessoal simples, intuitivo e visualmente acessível. Em vez de planilhas complexas, o sistema centraliza as receitas e despesas do usuário em um painel limpo, permitindo acompanhar tanto a saúde financeira do mês atual quanto o patrimônio acumulado ao longo do tempo em navegadores desktop e celulares.

### Principais Funcionalidades

* **Interface Responsiva e Multiplataforma (Web e Mobile):**
  * **Detecção Dinâmica de Tela (`useWindowDimensions`):** Adapta automaticamente a disposição dos elementos entre telas amplas (computador) e telas compactas (Android e iOS).
  * **Telas de Autenticação Adaptadas para Mobile:** Layout dedicado com topo curvo e identidade visual invertida entre Login (topo verde `#00572d` com `FincFinanceLogoCabecalho.png` sobre fundo `#eef1f4`) e Criar Conta (topo claro `#eef1f4` com `FincFinanceLogo.png` sobre fundo verde `#00572d`), além de rolagem integrada ao teclado (`KeyboardAvoidingView` + `ScrollView`) para evitar sobreposição dos campos, mantendo a arte original (`FundoTelaLogin.png`) no desktop.
  * **Dashboard Mobile Otimizado:** Gerenciamento de áreas seguras (`SafeAreaView`) para barras de status e navegação do sistema, empilhamento vertical dos cards de resumo, proteção contra corte de valores em descrições longas no histórico e campos empilhados no modal de cadastro.
* **Autenticação Completa de Usuários:** Cadastro de novas contas (armazenando o primeiro nome nos metadados do usuário para saudação personalizada), login seguro via e-mail/senha, persistência automática de sessão ao recarregar a página e logout.
* **Painel de Balanço Financeiro:**
  * **Saldo Geral:** Calcula automaticamente o valor acumulado de todas as entradas menos todas as saídas já registradas pelo usuário.
  * **Entradas e Saídas Mensais:** Filtra dinamicamente apenas as movimentações do mês corrente (`AAAA-MM`), zerando os contadores mensais automaticamente na virada de cada mês sem apagar o histórico do banco.
* **Gráficos Interativos e Dinâmicos (`react-native-svg`):**
  * **Resumo de Ganhos e Gastos (Barras):** Exibe uma janela deslizante dos últimos 8 meses até o mês atual, com largura e espaçamento proporcionalmente ajustados para telas móveis, permitindo clicar em qualquer barra para visualizar o valor exato de ganhos ou gastos daquele mês.
  * **Despesas por Categoria (Pizza):** Calcula a distribuição percentual das despesas do mês atual por categoria, exibindo valores detalhados ao clicar sobre cada fatia ou legenda.
* **Registro de Movimentações via Modal:** Formulário flutuante para lançamento de transações contendo valor, tipo (`Entrada` ou `Saída`), categorias dinâmicas (adaptadas automaticamente conforme o tipo selecionado), descrição, data e forma de pagamento (`Pix`, `Dinheiro`, `Cartão de Crédito` ou `Cartão de Débito`), com trava de segurança contra cliques duplicados.
* **Histórico de Transações:** Listagem ordenada da movimentação mais recente para a mais antiga, com diferenciação visual por cores (verde para entradas e vermelho para saídas).

---

## 🛠️ Tecnologias Utilizadas

* **React Native & Expo (SDK 58):** Framework base para construção da interface multiplataforma (Web, Android e iOS) com componentes nativos (`View`, `Text`, `TextInput`, `TouchableOpacity`, `Modal`, `ScrollView`, `Image`, `KeyboardAvoidingView`).
* **React Native Safe Area Context (`react-native-safe-area-context`):** Gerenciamento de margens seguras para barras de status e navegação em dispositivos móveis.
* **TypeScript:** Tipagem estática para maior segurança, organização e previsibilidade do código.
* **React Native SVG (`react-native-svg`):** Renderização vetorial utilizada na construção do gráfico circular (pizza) de despesas por categoria.
* **Supabase (BaaS):**
  * **Supabase Auth:** Gerenciamento de cadastro, login, tokens de sessão e armazenamento do `primeiro_nome` em `user_metadata`.
  * **PostgreSQL + RLS (Row Level Security):** Banco de dados relacional com políticas de segurança que garantem que cada usuário acesse e manipule exclusivamente suas próprias transações.

---

## 📂 Estrutura de Pastas

```text
FincFinance/
├── assets/                          # Recursos visuais e logotipos do sistema
│   ├── FincFinanceLogo.png          # Logotipo principal (tela de cadastro)
│   ├── FincFinanceLogoCabecalho.png # Logotipo horizontal (cabeçalho da Home)
│   ├── FundoTelaLogin.png           # Imagem de fundo da tela de login
│   ├── logoEntradas.png             # Ícone do card de Entradas
│   ├── logoSaidas.png               # Ícone do card de Saídas
│   └── logoSaldo.png                # Ícone do card de Saldo
├── src/
│   ├── components/
│   │   └── Graficos.tsx             # Componente dos gráficos interativos (Barras e Pizza)
│   ├── pages/
│   │   ├── CriarConta.tsx           # Tela de cadastro de novo usuário
│   │   ├── Home.tsx                 # Painel principal, modal de lançamentos e histórico
│   │   └── Login.tsx                # Tela de autenticação
│   └── supabase.ts                  # Configuração e inicialização do cliente Supabase
├── .env                             # Variáveis de ambiente (URL e Chave Anon do Supabase)
├── App.tsx                          # Componente raiz, controle de rotas e persistência de sessão
├── index.ts                         # Ponto de entrada da aplicação Expo
├── package.json                     # Dependências e scripts do projeto
├── tsconfig.json                    # Configurações do compilador TypeScript
└── README.md                        # Documentação do projeto
```

---

## 🗄️ Estrutura do Banco de Dados (Supabase)

Para que a aplicação funcione corretamente, o banco PostgreSQL no Supabase utiliza a tabela `public.transacoes` protegida por **Row Level Security (RLS)**:

```sql
CREATE TABLE public.transacoes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  valor NUMERIC(12, 2) NOT NULL CHECK (valor > 0),
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'saida')),
  categoria TEXT NOT NULL,
  descricao TEXT NOT NULL,
  data DATE NOT NULL DEFAULT CURRENT_DATE,
  forma_pagamento TEXT NOT NULL CHECK (forma_pagamento IN ('dinheiro', 'pix', 'credito', 'debito')),
  criado_em TIMESTAMPTZ DEFAULT now()
);

-- Habilita a segurança a nível de linha
ALTER TABLE public.transacoes ENABLE ROW LEVEL SECURITY;

-- Política que permite ao usuário gerenciar apenas os próprios registros
CREATE POLICY "Gerenciar proprias transacoes"
ON public.transacoes
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Permissões de acesso para usuários autenticados
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON TABLE public.transacoes TO authenticated;
```

---

## ⚙️ Como Executar o Projeto

### 1. Pré-requisitos

* **Node.js** (versão 18 ou superior) instalado na máquina.
* Conta configurada no **Supabase** com a tabela `transacoes` criada.

### 2. Instalação das Dependências

Clone o repositório, acesse a pasta do projeto e instale os pacotes necessários:

```bash
git clone https://github.com
cd FincFinance
npm install
npx expo install react-dom react-native-web react-native-svg react-native-safe-area-context
```

### 3. Configuração das Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto (ao lado do `package.json`) e preencha com as credenciais do seu projeto Supabase:

```env
EXPO_PUBLIC_SUPABASE_URL=https://supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sua-chave-publica-anon-key
```

### 4. Executando a Aplicação

Inicie o servidor de desenvolvimento do Expo:

```bash
# Para abrir diretamente no navegador (Web)
npx expo start --web

# Para abrir no celular via aplicativo Expo Go (escanear QR Code)
npx expo start
```

---

## 📄 Licença

Este projeto está sob a licença especificada no arquivo `LICENSE` deste repositório.
