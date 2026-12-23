import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../supabase';
import Graficos from '../components/Graficos';

export default function Home({ mudarTela }: any) {
  const [nomeUsuario, setNomeUsuario] = useState('');
  const [movimentacoes, setMovimentacoes] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState('Entrada');
  const [categoria, setCategoria] = useState('Salário');
  const [descricao, setDescricao] = useState('');
  const [data, setData] = useState('15/12/2026');
  const [forma, setForma] = useState('Pix');

  const [abrirTipo, setAbrirTipo] = useState(false);
  const [abrirCategoria, setAbrirCategoria] = useState(false);
  const [abrirForma, setAbrirForma] = useState(false);

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  async function carregarTransacoes() {
    const { data: lista, error } = await supabase
      .from('transacoes')
      .select('*')
      .order('criado_em', { ascending: false });

    if (error) {
      console.log('Erro ao buscar transações:', error.message);
    } else if (lista) {
      setMovimentacoes(lista);
    }
  }

  useEffect(() => {
    async function iniciarTela() {
      const { data } = await supabase.auth.getUser();
      const nomeSalvo = data.user?.user_metadata?.primeiro_nome;
      if (nomeSalvo) {
        setNomeUsuario(nomeSalvo);
      }
      carregarTransacoes();
    }
    iniciarTela();
  }, []);

  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = String(hoje.getMonth() + 1).padStart(2, '0');
  const prefixoMesAtual = `${anoAtual}-${mesAtual}`;

  const movimentacoesDoMes = movimentacoes.filter(
    (item) => item.data && item.data.startsWith(prefixoMesAtual)
  );

  const totalEntradas = movimentacoesDoMes
    .filter((item) => item.tipo === 'entrada')
    .reduce((soma, item) => soma + Number(item.valor), 0);

  const totalSaidas = movimentacoesDoMes
    .filter((item) => item.tipo === 'saida')
    .reduce((soma, item) => soma + Number(item.valor), 0);

  const saldo =
    movimentacoes
      .filter((item) => item.tipo === 'entrada')
      .reduce((soma, item) => soma + Number(item.valor), 0) -
    movimentacoes
      .filter((item) => item.tipo === 'saida')
      .reduce((soma, item) => soma + Number(item.valor), 0);

  function formatarValor(num: number) {
    return num.toFixed(2).replace('.', ',');
  }

  function formatarDataParaBanco(dataTexto: string) {
    if (dataTexto.includes('/')) {
      const partes = dataTexto.split('/');
      if (partes.length === 3) {
        return `${partes[2]}-${partes[1]}-${partes[0]}`;
      }
    }
    return dataTexto;
  }

  function formatarDataParaTela(dataBanco: string) {
    if (dataBanco && dataBanco.includes('-')) {
      const partes = dataBanco.split('-');
      if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
      }
    }
    return dataBanco;
  }

  function mapearFormaPagamento(formaTela: string) {
    if (formaTela === 'Dinheiro') return 'dinheiro';
    if (formaTela === 'Cartão de Crédito') return 'credito';
    if (formaTela === 'Cartão de Débito') return 'debito';
    return 'pix';
  }

  function exibirFormaNaTela(formaBanco: string) {
    if (formaBanco === 'dinheiro') return 'Dinheiro';
    if (formaBanco === 'credito') return 'Cartão de Crédito';
    if (formaBanco === 'debito') return 'Cartão de Débito';
    return 'Pix';
  }

  async function salvarMovimentacao() {
    if (salvando) return;

    const valorNumero = parseFloat(valor.replace(',', '.'));
    if (isNaN(valorNumero) || valorNumero <= 0) {
      alert('Digite um valor válido!');
      return;
    }

    setSalvando(true);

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

    await carregarTransacoes();
    setValor('');
    setDescricao('');
    setSalvando(false);
    setModalAberto(false);
  }

  async function sair() {
    await supabase.auth.signOut();
    mudarTela('login');
  }
  return (
    <SafeAreaView style={styles.containerSeguro} edges={['top', 'bottom']}>
      <View style={styles.fundo}>
        {/* Cabeçalho */}
        <View style={[styles.cabecalho, isMobile && styles.cabecalhoMobile]}>
          <View style={[styles.linhaTopoCabecalho, isMobile && styles.linhaTopoCabecalhoMobile]}>
            <Image
              source={require('../../assets/FincFinanceLogoCabecalho.png')}
              style={[styles.logoCabecalho, isMobile && styles.logoCabecalhoMobile]}
              resizeMode="contain"
            />
            {isMobile && (
              <TouchableOpacity onPress={sair} style={styles.botaoSair}>
                <Text style={styles.textoSair}>Sair</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.areaDireitaCabecalho}>
            <Text
              style={[styles.textoBemVindo, isMobile && styles.textoBemVindoMobile]}
              numberOfLines={1}
            >
              Bem-vindo{nomeUsuario ? `, ${nomeUsuario}` : ''}!
            </Text>
            {!isMobile && (
              <TouchableOpacity onPress={sair} style={styles.botaoSair}>
                <Text style={styles.textoSair}>Sair</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          {/* Cards de resumo financeiro */}
          <View style={[styles.balancoGeral, isMobile && styles.balancoGeralMobile]}>
            <View style={[styles.box, isMobile && styles.boxMobile]}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={[styles.textoSaldo, isMobile && { fontSize: 17 }]}>Saldo</Text>
                <Text style={[styles.valor, isMobile && { fontSize: 24 }]}>
                  R$: {formatarValor(saldo)}
                </Text>
              </View>
              <Image
                source={require('../../assets/logoSaldo.png')}
                style={[styles.iconeSaldo, isMobile && { width: 48, height: 48 }]}
                resizeMode="contain"
              />
            </View>

            <View style={[styles.box, isMobile && styles.boxMobile]}>
              <Image
                source={require('../../assets/logoEntradas.png')}
                style={[styles.iconeEsquerda, isMobile && { width: 40, height: 40 }]}
                resizeMode="contain"
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.textoEntradas, isMobile && { fontSize: 17 }]}>
                  Entradas este mês
                </Text>
                <Text style={[styles.valor, isMobile && { fontSize: 24 }]}>
                  R$: {formatarValor(totalEntradas)}
                </Text>
              </View>
            </View>

            <View style={[styles.box, isMobile && styles.boxMobile]}>
              <Image
                source={require('../../assets/logoSaidas.png')}
                style={[styles.iconeEsquerda, isMobile && { width: 40, height: 40 }]}
                resizeMode="contain"
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.textoSaidas, isMobile && { fontSize: 17 }]}>
                  Saídas este mês
                </Text>
                <Text style={[styles.valor, isMobile && { fontSize: 24 }]}>
                  R$: {formatarValor(totalSaidas)}
                </Text>
              </View>
            </View>
          </View>

          {/* Gráficos */}
          <Graficos movimentacoes={movimentacoes} />

          {/* Lista de movimentações */}
          <View style={[styles.historicoContainer, isMobile && styles.historicoContainerMobile]}>
            <Text style={styles.tituloHistorico}>Movimentações</Text>
            {movimentacoes.length === 0 ? (
              <Text style={{ color: '#6b7280' }}>
                Nenhuma movimentação registrada ainda.
              </Text>
            ) : (
              movimentacoes.map((item) => (
                <View key={item.id} style={styles.itemLista}>
                  <View style={styles.itemTextoContainer}>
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

        {/* Botão flutuante */}
        <TouchableOpacity
          style={[styles.botaoNovaMovimentacao, isMobile && styles.botaoNovaMovimentacaoMobile]}
          onPress={() => setModalAberto(true)}
        >
          <Text style={styles.textoBotaoFlutuante}>+ Nova movimentação</Text>
        </TouchableOpacity>

        {/* Modal Nova Movimentação */}
        <Modal visible={modalAberto} transparent={true} animationType="fade">
          <KeyboardAvoidingView
            style={styles.modalFundo}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.modalScroll}
              keyboardShouldPersistTaps="handled"
            >
              <View style={[styles.modalCaixa, isMobile && styles.modalCaixaMobile]}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitulo}>Nova Movimentação</Text>
                  <TouchableOpacity onPress={() => setModalAberto(false)}>
                    <Text style={styles.fecharModal}>×</Text>
                  </TouchableOpacity>
                </View>

                <View style={[styles.linhaTresColunas, isMobile && styles.linhaColunaMobile]}>
                  <View style={isMobile ? styles.colunaMobile : styles.coluna}>
                    <Text style={styles.label}>Valor R$:</Text>
                    <TextInput
                      style={styles.inputModal}
                      placeholder="0,00"
                      placeholderTextColor="#737373"
                      keyboardType="numeric"
                      value={valor}
                      onChangeText={setValor}
                    />
                  </View>

                  <View style={isMobile ? styles.colunaMobile : styles.coluna}>
                    <Text style={styles.label}>Tipo</Text>
                    <TouchableOpacity
                      style={styles.selectModal}
                      onPress={() => {
                        setAbrirTipo(!abrirTipo);
                        setAbrirCategoria(false);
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
                              setTipo(op);
                              setCategoria(op === 'Entrada' ? 'Salário' : 'Alimentação');
                              setAbrirTipo(false);
                            }}
                          >
                            <Text>{op}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>

                  <View style={isMobile ? styles.colunaMobile : styles.coluna}>
                    <Text style={styles.label}>Categoria</Text>
                    <TouchableOpacity
                      style={styles.selectModal}
                      onPress={() => {
                        setAbrirCategoria(!abrirCategoria);
                        setAbrirTipo(false);
                        setAbrirForma(false);
                      }}
                    >
                      <Text>{categoria}</Text>
                    </TouchableOpacity>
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
                              setCategoria(op);
                              setAbrirCategoria(false);
                            }}
                          >
                            <Text>{op}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                </View>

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
                <View style={[styles.linhaDuasColunas, isMobile && styles.linhaDuasColunasMobile]}>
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

                {/* Botão Salvar */}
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
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  containerSeguro: {
    flex: 1,
    backgroundColor: '#00572d',
  },
  fundo: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  cabecalho: {
    backgroundColor: '#00572d',
    paddingVertical: 14,
    paddingHorizontal: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  cabecalhoMobile: {
    flexDirection: 'column',
    alignItems: 'stretch',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    gap: 8,
  },
  linhaTopoCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linhaTopoCabecalhoMobile: {
    justifyContent: 'space-between',
  },
  logoCabecalho: {
    width: 190,
    height: 48,
  },
  logoCabecalhoMobile: {
    width: 155,
    height: 40,
  },
  areaDireitaCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  textoBemVindo: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  textoBemVindoMobile: {
    fontSize: 17,
  },
  botaoSair: {
    borderWidth: 1,
    borderColor: '#ffffff',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  textoSair: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  balancoGeral: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 40,
    gap: 24,
  },
  balancoGeralMobile: {
    flexDirection: 'column',
    paddingHorizontal: 16,
    gap: 14,
  },
  box: {
    flex: 1,
    minWidth: 260,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 8,
  },
  boxMobile: {
    minWidth: '100%',
    padding: 18,
  },
  textoSaldo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4b5563',
  },
  textoEntradas: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00572d',
  },
  textoSaidas: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#990000',
  },
  valor: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 4,
    color: '#000',
  },
  iconeSaldo: {
    width: 60,
    height: 60,
    marginLeft: 'auto',
  },
  iconeEsquerda: {
    width: 48,
    height: 48,
    marginRight: 16,
  },
  historicoContainer: {
    marginHorizontal: 40,
    marginTop: 24,
    marginBottom: 90,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
  },
  historicoContainerMobile: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 85,
    padding: 16,
  },
  tituloHistorico: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00572d',
    marginBottom: 12,
  },
  itemLista: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  itemTextoContainer: {
    flex: 1,
    paddingRight: 12,
  },
  itemCategoria: {
    fontWeight: 'bold',
    fontSize: 15,
  },
  itemDetalhes: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  itemValor: {
    fontWeight: 'bold',
    fontSize: 15,
    flexShrink: 0,
  },
  botaoNovaMovimentacao: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#00572d',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  botaoNovaMovimentacaoMobile: {
    bottom: 16,
    right: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  textoBotaoFlutuante: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalFundo: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCaixa: {
    width: '100%',
    maxWidth: 560,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 28,
  },
  modalCaixaMobile: {
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
  },
  fecharModal: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  linhaTresColunas: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
    zIndex: 10,
  },
  linhaColunaMobile: {
    flexDirection: 'column',
    gap: 12,
  },
  linhaDuasColunas: {
    flexDirection: 'row',
    gap: 14,
    width: '66%',
    marginBottom: 18,
    zIndex: 5,
  },
  linhaDuasColunasMobile: {
    width: '100%',
    gap: 10,
  },
  coluna: {
    flex: 1,
  },
  colunaMobile: {
    width: '100%',
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#111827',
  },
  inputModal: {
    height: 40,
    backgroundColor: '#d9d9d9',
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#1f2937',
  },
  selectModal: {
    height: 40,
    backgroundColor: '#d9d9d9',
    borderRadius: 6,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  listaOpcoes: {
    backgroundColor: '#e5e7eb',
    borderRadius: 6,
    marginTop: 4,
    borderWidth: 1,
    borderColor: '#9ca3af',
  },
  opcaoItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db',
  },
  btnSalvar: {
    height: 44,
    backgroundColor: '#00572d',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  textoBotao: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
