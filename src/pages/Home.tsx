// Importa o React e os hooks useState (guardar dados) e useEffect (rodar ao abrir a tela)
import React, { useState, useEffect } from 'react';
// Importa os componentes visuais do React Native
import {
  View, // Container semelhante à <div>
  Text, // Exibição de textos semelhante ao <p> ou <h1>
  TextInput, // Campo de digitação semelhante ao <input>
  TouchableOpacity, // Botão clicável personalizável
  Image, // Exibição de imagens semelhante ao <img>
  Modal, // Janela flutuante semelhante ao <dialog>
  ScrollView, // Área com barra de rolagem
  StyleSheet, // Criação dos estilos semelhante ao CSS
} from 'react-native';
// Importa a conexão configurada com o banco de dados Supabase
import { supabase } from '../supabase';
// Importa o componente que desenha os gráficos de barras e de pizza
import Graficos from '../components/Graficos';

// Define e exporta o componente da tela Home, recebendo a função mudarTela
export default function Home({ mudarTela }: any) {
  // Estado para guardar o primeiro nome do usuário logado
  const [nomeUsuario, setNomeUsuario] = useState('');
  // Estado para guardar a lista de transações vindas do banco
  const [movimentacoes, setMovimentacoes] = useState<any[]>([]);
  // Estado para controlar se a janela (modal) de nova movimentação está aberta
  const [modalAberto, setModalAberto] = useState(false);
  // Estado de trava para impedir cliques repetidos no botão Salvar
  const [salvando, setSalvando] = useState(false);

  // Estados dos campos do formulário dentro do modal
  const [valor, setValor] = useState(''); // Valor monetário
  const [tipo, setTipo] = useState('Entrada'); // Tipo: Entrada ou Saída
  const [categoria, setCategoria] = useState('Salário'); // Categoria escolhida
  const [descricao, setDescricao] = useState(''); // Descrição da movimentação
  const [data, setData] = useState('15/12/2026'); // Data da movimentação
  const [forma, setForma] = useState('Pix'); // Forma de pagamento

  // Estados para abrir ou fechar as listas de opções dentro do modal
  const [abrirTipo, setAbrirTipo] = useState(false); // Lista de Tipo
  const [abrirCategoria, setAbrirCategoria] = useState(false); // Lista de Categoria
  const [abrirForma, setAbrirForma] = useState(false); // Lista de Forma

  // Função que busca as transações do usuário no Supabase
  async function carregarTransacoes() {
    // Faz um SELECT na tabela 'transacoes' ordenando da mais recente para a mais antiga
    const { data: lista, error } = await supabase
      .from('transacoes')
      .select('*')
      .order('criado_em', { ascending: false });

    if (error) {
      console.log('Erro ao buscar transações:', error.message);
    } else if (lista) {
      // Atualiza o estado com a lista vinda do banco
      setMovimentacoes(lista);
    }
  }

  // Executa automaticamente assim que a tela Home é aberta
  useEffect(() => {
    async function iniciarTela() {
      // Busca os dados do usuário atualmente logado
      const { data } = await supabase.auth.getUser();
      // Pega o primeiro nome salvo no cadastro
      const nomeSalvo = data.user?.user_metadata?.primeiro_nome;
      if (nomeSalvo) {
        setNomeUsuario(nomeSalvo);
      }
      // Carrega as movimentações do banco
      carregarTransacoes();
    }
    iniciarTela();
  }, []);

  // Pega a data atual para filtrar o mês corrente
  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = String(hoje.getMonth() + 1).padStart(2, '0');
  const prefixoMesAtual = `${anoAtual}-${mesAtual}`; // Ex: "2026-12"

  // Filtra apenas as movimentações do mês atual
  const movimentacoesDoMes = movimentacoes.filter(
    (item) => item.data && item.data.startsWith(prefixoMesAtual)
  );

  // Soma apenas as entradas do mês atual
  const totalEntradas = movimentacoesDoMes
    .filter((item) => item.tipo === 'entrada')
    .reduce((soma, item) => soma + Number(item.valor), 0);

  // Soma apenas as saídas do mês atual
  const totalSaidas = movimentacoesDoMes
    .filter((item) => item.tipo === 'saida')
    .reduce((soma, item) => soma + Number(item.valor), 0);

  // Calcula o saldo acumulado de TODOS os meses
  const saldo =
    movimentacoes
      .filter((item) => item.tipo === 'entrada')
      .reduce((soma, item) => soma + Number(item.valor), 0) -
    movimentacoes
      .filter((item) => item.tipo === 'saida')
      .reduce((soma, item) => soma + Number(item.valor), 0);

  // Formata números para o padrão brasileiro com 2 casas e vírgula
  function formatarValor(num: number) {
    return num.toFixed(2).replace('.', ',');
  }

  // Converte "15/12/2026" para "2026-12-15" (formato DATE do banco)
  function formatarDataParaBanco(dataTexto: string) {
    if (dataTexto.includes('/')) {
      const partes = dataTexto.split('/');
      if (partes.length === 3) {
        return `${partes[2]}-${partes[1]}-${partes[0]}`;
      }
    }
    return dataTexto;
  }

  // Converte "2026-12-15" do banco para "15/12/2026" na tela
  function formatarDataParaTela(dataBanco: string) {
    if (dataBanco && dataBanco.includes('-')) {
      const partes = dataBanco.split('-');
      if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
      }
    }
    return dataBanco;
  }

  // Converte a forma escolhida para os valores aceitos pelo CHECK do banco
  function mapearFormaPagamento(formaTela: string) {
    if (formaTela === 'Dinheiro') return 'dinheiro';
    if (formaTela === 'Cartão de Crédito') return 'credito';
    if (formaTela === 'Cartão de Débito') return 'debito';
    return 'pix';
  }

  // Converte o valor do banco para texto legível na lista
  function exibirFormaNaTela(formaBanco: string) {
    if (formaBanco === 'dinheiro') return 'Dinheiro';
    if (formaBanco === 'credito') return 'Cartão de Crédito';
    if (formaBanco === 'debito') return 'Cartão de Débito';
    return 'Pix';
  }

  // Salva uma nova movimentação no Supabase
  async function salvarMovimentacao() {
    if (salvando) return; // Evita clique duplo

    const valorNumero = parseFloat(valor.replace(',', '.'));
    if (isNaN(valorNumero) || valorNumero <= 0) {
      alert('Digite um valor válido!');
      return;
    }

    setSalvando(true); // Bloqueia o botão

    const { error } = await supabase.from('transacoes').insert([
      {
        valor: valorNumero,
        tipo: tipo === 'Entrada' ? 'entrada' : 'saida',
        categoria: categoria,
        descricao: descricao.trim() || 'Sem descrição',
        data: formatarDataParaBanco(data),
        forma_pagamento: mapearFormaPagamento(forma),
      },
    ]);

    if (error) {
      alert('Erro ao salvar no banco: ' + error.message);
      setSalvando(false);
      return;
    }

    await carregarTransacoes(); // Atualiza a lista
    setValor(''); // Limpa campo valor
    setDescricao(''); // Limpa campo descrição
    setSalvando(false); // Libera botão
    setModalAberto(false); // Fecha o modal
  }

  // Desloga do Supabase e volta para a tela de login
  async function sair() {
    await supabase.auth.signOut();
    mudarTela('login');
  }
  return (
    // Container principal da tela
    <View style={styles.fundo}>
      {/* Barra superior verde (Cabeçalho) */}
      <View style={styles.cabecalho}>
        <Image
          source={require('../../assets/FincFinanceLogoCabecalho.png')}
          style={styles.logoCabecalho}
          resizeMode="contain"
        />
        <View style={styles.areaDireitaCabecalho}>
          <Text style={styles.textoBemVindo}>
            Bem-vindo{nomeUsuario ? `, ${nomeUsuario}` : ''}!
          </Text>
          <TouchableOpacity onPress={sair} style={styles.botaoSair}>
            <Text style={styles.textoSair}>Sair</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Área rolável para caber os cards, gráficos e histórico confortavelmente */}
      <ScrollView>
        {/* Cards de resumo financeiro lado a lado */}
        <View style={styles.balancoGeral}>
          {/* Card Saldo */}
          <View style={styles.box}>
            <View>
              <Text style={styles.textoSaldo}>Saldo</Text>
              <Text style={styles.valor}>R$: {formatarValor(saldo)}</Text>
            </View>
            <Image
              source={require('../../assets/logoSaldo.png')}
              style={styles.iconeSaldo}
              resizeMode="contain"
            />
          </View>

          {/* Card Entradas este mês */}
          <View style={styles.box}>
            <Image
              source={require('../../assets/logoEntradas.png')}
              style={styles.iconeEsquerda}
              resizeMode="contain"
            />
            <View>
              <Text style={styles.textoEntradas}>Entradas este mês</Text>
              <Text style={styles.valor}>R$: {formatarValor(totalEntradas)}</Text>
            </View>
          </View>

          {/* Card Saídas este mês */}
          <View style={styles.box}>
            <Image
              source={require('../../assets/logoSaidas.png')}
              style={styles.iconeEsquerda}
              resizeMode="contain"
            />
            <View>
              <Text style={styles.textoSaidas}>Saídas este mês</Text>
              <Text style={styles.valor}>R$: {formatarValor(totalSaidas)}</Text>
            </View>
          </View>
        </View>

        {/* Renderiza os dois gráficos passando a lista de movimentações vindas do banco */}
        <Graficos movimentacoes={movimentacoes} />

        {/* Lista de movimentações registradas */}
        <View style={styles.historicoContainer}>
          <Text style={styles.tituloHistorico}>Movimentações</Text>
          {movimentacoes.length === 0 ? (
            <Text style={{ color: '#6b7280' }}>
              Nenhuma movimentação registrada ainda.
            </Text>
          ) : (
            movimentacoes.map((item) => (
              <View key={item.id} style={styles.itemLista}>
                <View>
                  <Text style={styles.itemCategoria}>
                    {item.categoria} {item.descricao ? `- ${item.descricao}` : ''}
                  </Text>
                  <Text style={styles.itemDetalhes}>
                    {exibirFormaNaTela(item.forma_pagamento)} • {formatarDataParaTela(item.data)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.itemValor,
                    { color: item.tipo === 'saida' ? '#990000' : '#00572d' },
                  ]}
                >
                  {item.tipo === 'saida' ? '- ' : '+ '}R$: {formatarValor(Number(item.valor))}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Botão flutuante para abrir o modal */}
      <TouchableOpacity
        style={styles.botaoNovaMovimentacao}
        onPress={() => setModalAberto(true)}
      >
        <Text style={styles.textoBotaoFlutuante}>+ Nova movimentação</Text>
      </TouchableOpacity>
      {/* Modal Nova Movimentação */}
      <Modal visible={modalAberto} transparent={true} animationType="fade">
        <View style={styles.modalFundo}>
          <View style={styles.modalCaixa}>
            {/* Título e botão X para fechar */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitulo}>Nova Movimentação</Text>
              <TouchableOpacity onPress={() => setModalAberto(false)}>
                <Text style={styles.fecharModal}>×</Text>
              </TouchableOpacity>
            </View>

            {/* Linha 1: Valor, Tipo, Categoria */}
            <View style={styles.linhaTresColunas}>
              {/* Coluna 1: Valor */}
              <View style={styles.coluna}>
                <Text style={styles.label}>Valor R$:</Text>
                <TextInput
                  style={styles.inputModal}
                  placeholder="0,00"
                  placeholderTextColor="#737373"
                  value={valor}
                  onChangeText={setValor}
                />
              </View>

              {/* Coluna 2: Seletor de Tipo (Entrada ou Saída) */}
              <View style={styles.coluna}>
                <Text style={styles.label}>Tipo</Text>
                <TouchableOpacity
                  style={styles.selectModal}
                  onPress={() => {
                    setAbrirTipo(!abrirTipo); // Abre ou fecha a lista de Tipo
                    setAbrirCategoria(false); // Fecha as outras listas
                    setAbrirForma(false);
                  }}
                >
                  <Text>{tipo}</Text>
                </TouchableOpacity>
                {abrirTipo && (
                  <View style={styles.listaOpcoes}>
                    {['Entrada', 'Saída'].map((op) => (
                      <TouchableOpacity
                        key={op}
                        style={styles.opcaoItem}
                        onPress={() => {
                          setTipo(op); // Define Entrada ou Saída
                          // Troca automaticamente a categoria inicial para fazer sentido com o tipo
                          setCategoria(op === 'Entrada' ? 'Salário' : 'Alimentação');
                          setAbrirTipo(false); // Fecha a lista
                        }}
                      >
                        <Text>{op}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Coluna 3: Seletor de Categoria separado por Entrada ou Saída */}
              <View style={styles.coluna}>
                <Text style={styles.label}>Categoria</Text>
                <TouchableOpacity
                  style={styles.selectModal}
                  onPress={() => {
                    setAbrirCategoria(!abrirCategoria); // Abre ou fecha a lista de Categoria
                    setAbrirTipo(false);
                    setAbrirForma(false);
                  }}
                >
                  <Text>{categoria}</Text>
                </TouchableOpacity>
                {/* Mostra categorias de ganho se for Entrada, ou categorias de despesa se for Saída */}
                {abrirCategoria && (
                  <View style={styles.listaOpcoes}>
                    {(tipo === 'Entrada'
                      ? ['Salário', 'Freelance', 'Investimentos', 'Presente', 'Outros']
                      : ['Alimentação', 'Transporte', 'Moradia', 'Lazer', 'Saúde', 'Outros']
                    ).map((op) => (
                      <TouchableOpacity
                        key={op}
                        style={styles.opcaoItem}
                        onPress={() => {
                          setCategoria(op); // Define a categoria escolhida
                          setAbrirCategoria(false); // Fecha a lista
                        }}
                      >
                        <Text>{op}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            </View>

            {/* Linha 2: Descrição */}
            <View style={{ marginBottom: 14 }}>
              <TextInput
                style={styles.inputModal}
                placeholder="Descrição"
                placeholderTextColor="#737373"
                value={descricao}
                onChangeText={setDescricao}
              />
            </View>

            {/* Linha 3: Data e Forma de pagamento */}
            <View style={styles.linhaDuasColunas}>
              <View style={styles.coluna}>
                <TextInput
                  style={styles.inputModal}
                  placeholder="15/12/2026"
                  value={data}
                  onChangeText={setData}
                />
              </View>

              <View style={styles.coluna}>
                <TouchableOpacity
                  style={styles.selectModal}
                  onPress={() => {
                    setAbrirForma(!abrirForma);
                    setAbrirTipo(false);
                    setAbrirCategoria(false);
                  }}
                >
                  <Text>{forma}</Text>
                </TouchableOpacity>
                {abrirForma && (
                  <View style={styles.listaOpcoes}>
                    {[
                      'Pix',
                      'Dinheiro',
                      'Cartão de Crédito',
                      'Cartão de Débito',
                    ].map((op) => (
                      <TouchableOpacity
                        key={op}
                        style={styles.opcaoItem}
                        onPress={() => {
                          setForma(op);
                          setAbrirForma(false);
                        }}
                      >
                        <Text>{op}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            </View>

            {/* Botão Salvar com trava contra clique duplo */}
            <TouchableOpacity
              style={[styles.btnSalvar, salvando && { backgroundColor: '#9f9f9f' }]}
              onPress={salvarMovimentacao}
              disabled={salvando}
            >
              <Text style={styles.textoBotao}>
                {salvando ? 'Salvando...' : 'Salvar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
// Bloco de estilos da tela Home (equivalente ao arquivo CSS)
const styles = StyleSheet.create({
  // Fundo principal cinza claro da página
  fundo: {
    flex: 1, // Ocupa todo o espaço disponível
    minHeight: '100vh' as any, // Garante altura mínima de 100% da tela no navegador
    backgroundColor: '#f2f2f2', // Cor de fundo cinza claro
  },
  // Faixa verde superior do cabeçalho
  cabecalho: {
    backgroundColor: '#00572d', // Cor verde escuro padrão do sistema
    paddingVertical: 14, // Espaçamento interno em cima e embaixo
    paddingHorizontal: 40, // Espaçamento interno nas laterais
    flexDirection: 'row', // Organiza os itens lado a lado (horizontal)
    justifyContent: 'space-between', // Empurra o logo para a esquerda e o texto para a direita
    alignItems: 'center', // Centraliza os itens verticalmente
    marginBottom: 24, // Espaço externo abaixo do cabeçalho
  },
  // Tamanho da imagem do logotipo no cabeçalho
  logoCabecalho: {
    width: 190, // Largura da imagem
    height: 48, // Altura da imagem
  },
  // Agrupamento da saudação e botão Sair no lado direito
  areaDireitaCabecalho: {
    flexDirection: 'row', // Coloca o texto e o botão lado a lado
    alignItems: 'center', // Centraliza verticalmente
    gap: 20, // Espaço entre o texto e o botão
  },
  // Texto branco "Bem-vindo, Nome!"
  textoBemVindo: {
    color: '#ffffff', // Cor do texto branca
    fontSize: 22, // Tamanho da fonte
    fontWeight: 'bold', // Deixa o texto em negrito
  },
  // Botão com borda branca para sair da conta
  botaoSair: {
    borderWidth: 1, // Espessura da borda
    borderColor: '#ffffff', // Cor da borda branca
    paddingVertical: 6, // Espaçamento interno vertical
    paddingHorizontal: 14, // Espaçamento interno horizontal
    borderRadius: 6, // Arredondamento dos cantos
  },
  // Texto interno do botão Sair
  textoSair: {
    color: '#ffffff', // Cor branca
    fontWeight: 'bold', // Negrito
  },
  // Container que segura os 3 cards de resumo financeiro
  balancoGeral: {
    flexDirection: 'row', // Coloca os cards lado a lado
    flexWrap: 'wrap', // Permite quebrar linha se a tela for pequena
    paddingHorizontal: 40, // Margem interna nas laterais
    gap: 24, // Espaço entre cada card
  },
  // Estilo padrão de cada card branco com sombra
  box: {
    flex: 1, // Faz os 3 cards dividirem a largura igualmente
    minWidth: 260, // Largura mínima antes de quebrar linha
    backgroundColor: '#ffffff', // Fundo branco
    borderRadius: 12, // Cantos arredondados
    padding: 24, // Espaçamento interno
    flexDirection: 'row', // Alinha texto e ícone lado a lado
    alignItems: 'center', // Centraliza verticalmente
    shadowColor: '#000', // Cor da sombra
    shadowOffset: { width: 0, height: 8 }, // Deslocamento da sombra para baixo
    shadowOpacity: 0.25, // Transparência da sombra
    shadowRadius: 15, // Suavidade da sombra
    elevation: 8, // Sombra no Android
  },
  // Título do card Saldo
  textoSaldo: {
    fontSize: 20, // Tamanho da letra
    fontWeight: 'bold', // Negrito
    color: '#4b5563', // Cinza escuro
  },
  // Título do card Entradas
  textoEntradas: {
    fontSize: 20, // Tamanho da letra
    fontWeight: 'bold', // Negrito
    color: '#00572d', // Verde escuro
  },
  // Título do card Saídas
  textoSaidas: {
    fontSize: 20, // Tamanho da letra
    fontWeight: 'bold', // Negrito
    color: '#990000', // Vermelho escuro
  },
  // Valor numérico grande em reais dentro dos cards
  valor: {
    fontSize: 30, // Tamanho grande para destaque
    fontWeight: 'bold', // Negrito
    marginTop: 4, // Pequeno espaço acima do número
    color: '#000', // Cor preta
  },
  // Ícone da carteira no card Saldo
  iconeSaldo: {
    width: 60, // Largura do ícone
    height: 60, // Altura do ícone
    marginLeft: 'auto', // Empurra o ícone totalmente para a direita do card
  },
  // Ícones das setas nos cards Entradas e Saídas
  iconeEsquerda: {
    width: 48, // Largura do ícone
    height: 48, // Altura do ícone
    marginRight: 16, // Espaço à direita entre o ícone e o texto
  },
  // Caixa branca do histórico de movimentações
  historicoContainer: {
    marginHorizontal: 40, // Margem externa nas laterais
    marginTop: 24, // Espaço acima
    marginBottom: 90, // Espaço abaixo para não ficar atrás do botão flutuante
    backgroundColor: '#ffffff', // Fundo branco
    borderRadius: 12, // Cantos arredondados
    padding: 24, // Espaçamento interno
  },
  // Título "Movimentações"
  tituloHistorico: {
    fontSize: 18, // Tamanho da fonte
    fontWeight: 'bold', // Negrito
    color: '#00572d', // Verde escuro
    marginBottom: 12, // Espaço abaixo do título
  },
  // Linha individual de cada transação listada
  itemLista: {
    flexDirection: 'row', // Informações à esquerda e valor à direita
    justifyContent: 'space-between', // Separa os dois lados
    alignItems: 'center', // Centraliza verticalmente
    paddingVertical: 12, // Espaçamento interno em cima e embaixo
    borderBottomWidth: 1, // Linha divisória fina na parte inferior
    borderBottomColor: '#e5e7eb', // Cor cinza claro da linha divisória
  },
  // Texto principal da linha (Categoria - Descrição)
  itemCategoria: {
    fontWeight: 'bold', // Negrito
    fontSize: 15, // Tamanho da letra
  },
  // Texto secundário da linha (Forma de pagamento • Data)
  itemDetalhes: {
    fontSize: 12, // Letra menor
    color: '#6b7280', // Cinza médio
  },
  // Valor colorido à direita de cada transação
  itemValor: {
    fontWeight: 'bold', // Negrito
    fontSize: 16, // Tamanho da letra
  },
  // Botão verde arredondado fixo no canto inferior direito
  botaoNovaMovimentacao: {
    position: 'absolute', // Fixa o botão flutuando sobre a tela
    bottom: 24, // Distância da borda inferior
    right: 24, // Distância da borda direita
    backgroundColor: '#00572d', // Cor verde escuro
    paddingVertical: 14, // Altura interna do botão
    paddingHorizontal: 24, // Largura interna do botão
    borderRadius: 50, // Deixa o botão totalmente arredondado (pílula)
    shadowColor: '#000', // Cor da sombra
    shadowOffset: { width: 0, height: 6 }, // Deslocamento da sombra
    shadowOpacity: 0.25, // Opacidade da sombra
    shadowRadius: 10, // Espalhamento da sombra
    elevation: 6, // Sombra no Android
  },
  // Texto branco dentro do botão "+ Nova movimentação"
  textoBotaoFlutuante: {
    color: '#ffffff', // Cor branca
    fontSize: 16, // Tamanho da letra
    fontWeight: 'bold', // Negrito
  },
  // Fundo escuro transparente que cobre a tela quando o modal abre
  modalFundo: {
    flex: 1, // Ocupa a tela inteira
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // Preto com 60% de transparência
    justifyContent: 'center', // Centraliza o modal verticalmente
    alignItems: 'center', // Centraliza o modal horizontalmente
    padding: 20, // Margem de segurança nas bordas
  },
  // Caixa branca interna da janela modal
  modalCaixa: {
    width: '100%', // Ocupa toda a largura disponível até o limite
    maxWidth: 560, // Largura máxima da janela modal
    backgroundColor: '#ffffff', // Fundo branco
    borderRadius: 12, // Cantos arredondados
    padding: 28, // Espaçamento interno
  },
  // Cabeçalho do modal com título e botão X
  modalHeader: {
    flexDirection: 'row', // Título à esquerda e X à direita
    justifyContent: 'space-between', // Empurra para as pontas
    alignItems: 'center', // Centraliza verticalmente
    marginBottom: 20, // Espaço abaixo do cabeçalho
  },
  // Título "Nova Movimentação"
  modalTitulo: {
    fontSize: 22, // Tamanho da fonte
    fontWeight: 'bold', // Negrito
    color: '#111827', // Quase preto
  },
  // Botão X para fechar o modal
  fecharModal: {
    fontSize: 28, // Tamanho grande para facilitar o clique
    fontWeight: 'bold', // Negrito
    color: '#111827', // Quase preto
  },
  // Primeira linha do formulário com 3 colunas (Valor, Tipo, Categoria)
  linhaTresColunas: {
    flexDirection: 'row', // Coloca os 3 campos lado a lado
    gap: 14, // Espaço entre os campos
    marginBottom: 14, // Espaço abaixo da linha
    zIndex: 10, // Garante que a lista suspensa fique por cima dos campos de baixo
  },
  // Terceira linha do formulário com 2 colunas (Data, Forma)
  linhaDuasColunas: {
    flexDirection: 'row', // Coloca os 2 campos lado a lado
    gap: 14, // Espaço entre os campos
    width: '66%', // Ocupa dois terços da largura (igual ao layout original)
    marginBottom: 18, // Espaço abaixo da linha
    zIndex: 5, // Mantém a lista suspensa acima do botão Salvar
  },
  // Coluna flexível usada dentro das linhas do formulário
  coluna: {
    flex: 1, // Faz cada coluna ter o mesmo tamanho dentro da linha
  },
  // Rótulo de texto acima de cada campo
  label: {
    fontSize: 13, // Tamanho da fonte
    fontWeight: 'bold', // Negrito
    marginBottom: 6, // Espaço entre o texto e a caixa de entrada
    color: '#111827', // Cor escura
  },
  // Campo de entrada de texto cinza dentro do modal
  inputModal: {
    height: 40, // Altura fixa do campo
    backgroundColor: '#d9d9d9', // Fundo cinza
    borderRadius: 6, // Cantos levemente arredondados
    paddingHorizontal: 12, // Espaço interno nas laterais do texto
    fontSize: 14, // Tamanho da letra digitada
    color: '#1f2937', // Cor do texto digitado
  },
  // Caixa cinza clicável que simula o <select> no React Native
  selectModal: {
    height: 40, // Mesma altura dos inputs
    backgroundColor: '#d9d9d9', // Mesmo fundo cinza
    borderRadius: 6, // Cantos arredondados
    paddingHorizontal: 12, // Espaço interno lateral
    justifyContent: 'center', // Centraliza o texto selecionado verticalmente
  },
  // Lista suspensa que abre ao clicar em Tipo, Categoria ou Forma
  listaOpcoes: {
    backgroundColor: '#e5e7eb', // Cinza claro
    borderRadius: 6, // Cantos arredondados
    marginTop: 4, // Pequeno espaço abaixo do seletor
    borderWidth: 1, // Borda fina
    borderColor: '#9ca3af', // Cor cinza da borda
  },
  // Cada opção clicável dentro da lista suspensa
  opcaoItem: {
    paddingVertical: 8, // Altura de cada opção
    paddingHorizontal: 12, // Espaçamento lateral
    borderBottomWidth: 1, // Linha separadora entre opções
    borderBottomColor: '#d1d5db', // Cor da linha separadora
  },
  // Botão verde de Salvar no final do modal
  btnSalvar: {
    height: 44, // Altura do botão
    backgroundColor: '#00572d', // Cor verde escuro
    borderRadius: 8, // Cantos arredondados
    justifyContent: 'center', // Centraliza o texto verticalmente
    alignItems: 'center', // Centraliza o texto horizontalmente
    marginTop: 6, // Pequeno espaço acima
  },
  // Texto branco dentro do botão Salvar
  textoBotao: {
    color: '#ffffff', // Cor branca
    fontSize: 16, // Tamanho da letra
    fontWeight: 'bold', // Negrito
  },
});
