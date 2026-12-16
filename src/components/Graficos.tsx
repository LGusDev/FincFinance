// Importa o React e o hook useState para guardar qual barra ou fatia foi clicada
import React, { useState } from 'react';
// Importa os componentes visuais básicos do React Native (incluindo TouchableOpacity para cliques)
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
// Importa Svg e Path para desenhar as fatias do gráfico de pizza
import Svg, { Path } from 'react-native-svg';

// Componente que recebe a lista de movimentações vindas do banco
export default function Graficos({ movimentacoes }: { movimentacoes: any[] }) {
  // Estado que guarda o texto detalhado quando o usuário clica em uma barra de Ganhos ou Gastos
  const [detalheBarra, setDetalheBarra] = useState('');
  // Estado que guarda o texto detalhado quando o usuário clica em uma fatia de Despesas
  const [detalhePizza, setDetalhePizza] = useState('');

  // Função auxiliar para formatar números no padrão brasileiro (ex: 1.500,00)
  function formatarReais(valor: number) {
    return valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  // Lista com as siglas dos 12 meses do ano
  const todosOsMeses = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
  ];

  // Pega a data atual do dispositivo
  const dataAtual = new Date();
  const listaUltimos8Meses = [];

  // Gera automaticamente os últimos 8 meses terminando no mês atual
  for (let i = 7; i >= 0; i--) {
    const dataRef = new Date(dataAtual.getFullYear(), dataAtual.getMonth() - i, 1);
    const anoRef = dataRef.getFullYear();
    const mesIndex = dataRef.getMonth();
    const mesNumero = String(mesIndex + 1).padStart(2, '0');

    listaUltimos8Meses.push({
      nome: todosOsMeses[mesIndex],
      prefixo: `${anoRef}-${mesNumero}`, // Ex: "2026-12"
    });
  }

  // Soma os ganhos (entradas) e gastos (saídas) reais de cada um dos 8 meses
  const dadosMeses = listaUltimos8Meses.map((mesInfo) => {
    const movsMes = movimentacoes.filter(
      (m) => m.data && m.data.startsWith(mesInfo.prefixo)
    );

    const ganhos = movsMes
      .filter((m) => m.tipo === 'entrada')
      .reduce((acc, m) => acc + Number(m.valor), 0);

    const gastos = movsMes
      .filter((m) => m.tipo === 'saida')
      .reduce((acc, m) => acc + Number(m.valor), 0);

    return { nome: mesInfo.nome, ganhos, gastos };
  });

  // Descobre o maior valor para calcular a altura proporcional das barras
  const maiorValor = Math.max(
    3500,
    ...dadosMeses.map((d) => Math.max(d.ganhos, d.gastos))
  );

  // Monta o prefixo do mês atual (ex: "2026-12") para filtrar a pizza
  const prefixoMesAtual = `${dataAtual.getFullYear()}-${String(
    dataAtual.getMonth() + 1
  ).padStart(2, '0')}`;

  // Filtra apenas as saídas do mês atual
  const saidas = movimentacoes.filter(
    (m) => m.tipo === 'saida' && m.data && m.data.startsWith(prefixoMesAtual)
  );
  const totalDespesas = saidas.reduce((acc, m) => acc + Number(m.valor), 0);

  // Agrupa os valores somados por categoria
  const mapaCategorias: Record<string, number> = {};
  saidas.forEach((item) => {
    const cat = item.categoria || 'Outros';
    mapaCategorias[cat] = (mapaCategorias[cat] || 0) + Number(item.valor);
  });

  // Paleta de tons de verde
  const coresPizza = ['#008037', '#00b159', '#6ac419', '#7ef213', '#00572d'];

  // Monta a lista de fatias com porcentagem e cor ordenadas da maior para a menor
  const fatiasPizza = Object.entries(mapaCategorias)
    .map(([nome, valor], idx) => ({
      nome,
      valor,
      porcentagem: totalDespesas > 0 ? (valor / totalDespesas) * 100 : 0,
      cor: coresPizza[idx % coresPizza.length],
    }))
    .sort((a, b) => b.valor - a.valor);

  // Calcula o desenho geométrico (arco SVG) de cada fatia da pizza
  function criarCaminhoFatia(
    cx: number,
    cy: number,
    raio: number,
    anguloInicio: number,
    anguloFim: number
  ) {
    // Se uma única categoria for 100% das despesas, desenha um círculo completo
    if (anguloFim - anguloInicio >= 359.9) {
      return `M ${cx} ${cy - raio} A ${raio} ${raio} 0 1 1 ${cx} ${cy + raio} A ${raio} ${raio} 0 1 1 ${cx} ${cy - raio} Z`;
    }
    const radInicio = ((anguloInicio - 90) * Math.PI) / 180;
    const radFim = ((anguloFim - 90) * Math.PI) / 180;

    const x1 = cx + raio * Math.cos(radInicio);
    const y1 = cy + raio * Math.sin(radInicio);
    const x2 = cx + raio * Math.cos(radFim);
    const y2 = cy + raio * Math.sin(radFim);

    const arcoGrande = anguloFim - anguloInicio > 180 ? 1 : 0;

    return `M ${cx} ${cy} L ${x1} ${y1} A ${raio} ${raio} 0 ${arcoGrande} 1 ${x2} ${y2} Z`;
  }

  let anguloAcumulado = 0;
  return (
    // Linha principal com os dois cards de gráficos lado a lado
    <View style={styles.containerGraficos}>
      {/* CARD ESQUERDO: GRÁFICO DE BARRAS CLICÁVEL */}
      <View style={styles.cardBarras}>
        <View style={styles.topoCard}>
          <Text style={styles.tituloCard}>Resumo de ganhos e gastos</Text>
          {/* Mostra o valor exato quando o usuário clica em alguma barra */}
          {detalheBarra !== '' && (
            <View style={styles.badgeDetalhe}>
              <Text style={styles.textoDetalhe}>{detalheBarra}</Text>
            </View>
          )}
        </View>

        {/* Legenda Ganhos e Gastos */}
        <View style={styles.legendaContainer}>
          <View style={styles.legendaItem}>
            <View style={[styles.bolinha, { backgroundColor: '#00572d' }]} />
            <Text style={styles.textoLegenda}>Ganhos</Text>
          </View>
          <View style={styles.legendaItem}>
            <View style={[styles.bolinha, { backgroundColor: '#cbd5e1' }]} />
            <Text style={styles.textoLegenda}>Gastos</Text>
          </View>
        </View>

        {/* Área do gráfico com escala à esquerda e barras à direita */}
        <View style={styles.areaGraficoBarras}>
          {/* Escala vertical */}
          <View style={styles.eixoY}>
            {[3500, 3000, 2500, 2000, 1500, 1000, 500, 0].map((num) => (
              <Text key={num} style={styles.textoEixoY}>
                {num.toLocaleString('pt-BR')}
              </Text>
            ))}
          </View>

          {/* Colunas dos últimos 8 meses */}
          <View style={styles.colunasMeses}>
            {dadosMeses.map((mes) => {
              const alturaGanhos = Math.min(150, (mes.ganhos / maiorValor) * 150);
              const alturaGastos = Math.min(150, (mes.gastos / maiorValor) * 150);

              return (
                <View key={mes.nome} style={styles.grupoMes}>
                  <View style={styles.parBarras}>
                    {/* Barra verde clicável (Ganhos) */}
                    <TouchableOpacity
                      onPress={() =>
                        setDetalheBarra(
                          `${mes.nome} • Ganhos: R$ ${formatarReais(mes.ganhos)}`
                        )
                      }
                      style={[
                        styles.barra,
                        { height: Math.max(6, alturaGanhos), backgroundColor: '#00572d' },
                      ]}
                    />
                    {/* Barra cinza clicável (Gastos) */}
                    <TouchableOpacity
                      onPress={() =>
                        setDetalheBarra(
                          `${mes.nome} • Gastos: R$ ${formatarReais(mes.gastos)}`
                        )
                      }
                      style={[
                        styles.barra,
                        { height: Math.max(6, alturaGastos), backgroundColor: '#cbd5e1' },
                      ]}
                    />
                  </View>
                  <Text style={styles.textoMes}>{mes.nome}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* CARD DIREITO: GRÁFICO DE PIZZA CLICÁVEL */}
      <View style={styles.cardPizza}>
        <Text style={styles.tituloCard}>Despesas por categoria</Text>

        {/* Mostra o valor exato da categoria quando clicada */}
        {detalhePizza !== '' && (
          <View style={[styles.badgeDetalhe, { marginBottom: 8 }]}>
            <Text style={styles.textoDetalhe}>{detalhePizza}</Text>
          </View>
        )}

        {fatiasPizza.length === 0 ? (
          <Text style={styles.vazioPizza}>Nenhuma despesa este mês.</Text>
        ) : (
          <View style={styles.conteudoPizza}>
            {/* Desenho circular SVG da pizza com fatias clicáveis */}
            <Svg width={150} height={150} viewBox="0 0 150 150">
              {fatiasPizza.map((fatia) => {
                const grausFatia = (fatia.porcentagem / 100) * 360;
                const caminho = criarCaminhoFatia(
                  75,
                  75,
                  70,
                  anguloAcumulado,
                  anguloAcumulado + grausFatia
                );
                anguloAcumulado += grausFatia;

                return (
                  <Path
                    key={fatia.nome}
                    d={caminho}
                    fill={fatia.cor}
                    onPress={() =>
                      setDetalhePizza(
                        `${fatia.nome}: R$ ${formatarReais(fatia.valor)} (${fatia.porcentagem
                          .toFixed(1)
                          .replace('.', ',')}%)`
                      )
                    }
                  />
                );
              })}
            </Svg>

            {/* Rótulos clicáveis com nome da categoria e porcentagem */}
            <View style={styles.listaRotulosPizza}>
              {fatiasPizza.map((fatia) => (
                <TouchableOpacity
                  key={fatia.nome}
                  style={styles.rotuloItem}
                  onPress={() =>
                    setDetalhePizza(
                      `${fatia.nome}: R$ ${formatarReais(fatia.valor)} (${fatia.porcentagem
                        .toFixed(1)
                        .replace('.', ',')}%)`
                    )
                  }
                >
                  <View style={[styles.bolinha, { backgroundColor: fatia.cor }]} />
                  <Text style={styles.textoRotulo}>
                    {fatia.nome}{' '}
                    <Text style={{ fontWeight: 'bold' }}>
                      {fatia.porcentagem.toFixed(1).replace('.', ',')}%
                    </Text>
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
// Estilos dos dois cards de gráficos
const styles = StyleSheet.create({
  containerGraficos: {
    flexDirection: 'row', // Alinha os 2 cards lado a lado
    flexWrap: 'wrap', // Quebra linha em telas pequenas
    paddingHorizontal: 40, // Mesma margem lateral dos cards superiores
    marginTop: 24, // Espaço acima
    gap: 24, // Espaço entre os cards
  },
  cardBarras: {
    flex: 2, // Ocupa 2/3 da largura
    minWidth: 320,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  cardPizza: {
    flex: 1, // Ocupa 1/3 da largura
    minWidth: 280,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  topoCard: {
    flexDirection: 'row', // Título à esquerda e valor clicado à direita
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 8,
  },
  tituloCard: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  // Caixinha verde clara que exibe o valor exato quando clica na barra ou fatia
  badgeDetalhe: {
    backgroundColor: '#e6f4ea',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#00572d',
  },
  textoDetalhe: {
    color: '#00572d',
    fontWeight: 'bold',
    fontSize: 13,
  },
  legendaContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 12,
  },
  legendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bolinha: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  textoLegenda: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '600',
  },
  areaGraficoBarras: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 180,
  },
  eixoY: {
    justifyContent: 'space-between',
    height: 155,
    paddingRight: 10,
    marginBottom: 20,
  },
  textoEixoY: {
    fontSize: 11,
    color: '#6b7280',
    textAlign: 'right',
  },
  colunasMeses: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 4,
  },
  grupoMes: {
    alignItems: 'center',
  },
  parBarras: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    marginBottom: 6,
  },
  barra: {
    width: 18,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  textoMes: {
    fontSize: 12,
    color: '#4b5563',
    fontWeight: '600',
  },
  conteudoPizza: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 10,
  },
  listaRotulosPizza: {
    gap: 8,
  },
  rotuloItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  textoRotulo: {
    fontSize: 13,
    color: '#1f2937',
  },
  vazioPizza: {
    color: '#6b7280',
    marginTop: 40,
    textAlign: 'center',
  },
});
