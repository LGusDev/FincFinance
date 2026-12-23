import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

export default function Graficos({ movimentacoes }: { movimentacoes: any[] }) {
  const [detalheBarra, setDetalheBarra] = useState('');
  const [detalhePizza, setDetalhePizza] = useState('');

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  function formatarReais(valor: number) {
    return valor.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  const todosOsMeses = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
  ];

  const dataAtual = new Date();
  const listaUltimos8Meses = [];

  for (let i = 7; i >= 0; i--) {
    const dataRef = new Date(dataAtual.getFullYear(), dataAtual.getMonth() - i, 1);
    const anoRef = dataRef.getFullYear();
    const mesIndex = dataRef.getMonth();
    const mesNumero = String(mesIndex + 1).padStart(2, '0');

    listaUltimos8Meses.push({
      nome: todosOsMeses[mesIndex],
      prefixo: `${anoRef}-${mesNumero}`,
    });
  }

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

  const maiorValor = Math.max(
    3500,
    ...dadosMeses.map((d) => Math.max(d.ganhos, d.gastos))
  );

  const prefixoMesAtual = `${dataAtual.getFullYear()}-${String(
    dataAtual.getMonth() + 1
  ).padStart(2, '0')}`;

  const saidas = movimentacoes.filter(
    (m) => m.tipo === 'saida' && m.data && m.data.startsWith(prefixoMesAtual)
  );
  const totalDespesas = saidas.reduce((acc, m) => acc + Number(m.valor), 0);

  const mapaCategorias: Record<string, number> = {};
  saidas.forEach((item) => {
    const cat = item.categoria || 'Outros';
    mapaCategorias[cat] = (mapaCategorias[cat] || 0) + Number(item.valor);
  });

  const coresPizza = ['#008037', '#00b159', '#6ac419', '#7ef213', '#00572d'];

  const fatiasPizza = Object.entries(mapaCategorias)
    .map(([nome, valor], idx) => ({
      nome,
      valor,
      porcentagem: totalDespesas > 0 ? (valor / totalDespesas) * 100 : 0,
      cor: coresPizza[idx % coresPizza.length],
    }))
    .sort((a, b) => b.valor - a.valor);

  function criarCaminhoFatia(
    cx: number,
    cy: number,
    raio: number,
    anguloInicio: number,
    anguloFim: number
  ) {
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
    <View style={[styles.containerGraficos, isMobile && styles.containerGraficosMobile]}>
      {/* CARD ESQUERDO: GRÁFICO DE BARRAS CLICÁVEL */}
      <View style={[styles.cardBarras, isMobile && styles.cardMobile]}>
        <View style={styles.topoCard}>
          <Text style={[styles.tituloCard, isMobile && { fontSize: 16 }]}>
            Resumo de ganhos e gastos
          </Text>
          {detalheBarra !== '' && (
            <View style={styles.badgeDetalhe}>
              <Text style={styles.textoDetalhe}>{detalheBarra}</Text>
            </View>
          )}
        </View>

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

        <View style={styles.areaGraficoBarras}>
          <View style={[styles.eixoY, isMobile && { paddingRight: 6 }]}>
            {[3500, 3000, 2500, 2000, 1500, 1000, 500, 0].map((num) => (
              <Text key={num} style={[styles.textoEixoY, isMobile && { fontSize: 10 }]}>
                {num.toLocaleString('pt-BR')}
              </Text>
            ))}
          </View>

          <View style={styles.colunasMeses}>
            {dadosMeses.map((mes) => {
              const alturaGanhos = Math.min(150, (mes.ganhos / maiorValor) * 150);
              const alturaGastos = Math.min(150, (mes.gastos / maiorValor) * 150);

              return (
                <View key={mes.nome} style={styles.grupoMes}>
                  <View style={[styles.parBarras, isMobile && { gap: 2 }]}>
                    <TouchableOpacity
                      onPress={() =>
                        setDetalheBarra(
                          `${mes.nome} • Ganhos: R$ ${formatarReais(mes.ganhos)}`
                        )
                      }
                      style={[
                        styles.barra,
                        isMobile && styles.barraMobile,
                        { height: Math.max(6, alturaGanhos), backgroundColor: '#00572d' },
                      ]}
                    />
                    <TouchableOpacity
                      onPress={() =>
                        setDetalheBarra(
                          `${mes.nome} • Gastos: R$ ${formatarReais(mes.gastos)}`
                        )
                      }
                      style={[
                        styles.barra,
                        isMobile && styles.barraMobile,
                        { height: Math.max(6, alturaGastos), backgroundColor: '#cbd5e1' },
                      ]}
                    />
                  </View>
                  <Text style={[styles.textoMes, isMobile && { fontSize: 10 }]}>
                    {mes.nome}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* CARD DIREITO: GRÁFICO DE PIZZA CLICÁVEL */}
      <View style={[styles.cardPizza, isMobile && styles.cardMobile]}>
        <Text style={[styles.tituloCard, isMobile && { fontSize: 16 }]}>
          Despesas por categoria
        </Text>

        {detalhePizza !== '' && (
          <View style={[styles.badgeDetalhe, { marginBottom: 8 }]}>
            <Text style={styles.textoDetalhe}>{detalhePizza}</Text>
          </View>
        )}

        {fatiasPizza.length === 0 ? (
          <Text style={styles.vazioPizza}>Nenhuma despesa este mês.</Text>
        ) : (
          <View style={styles.conteudoPizza}>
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
const styles = StyleSheet.create({
  containerGraficos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 40,
    marginTop: 24,
    gap: 24,
  },
  containerGraficosMobile: {
    flexDirection: 'column',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 14,
  },
  cardBarras: {
    flex: 2,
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
    flex: 1,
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
  cardMobile: {
    minWidth: '100%',
    padding: 16,
  },
  topoCard: {
    flexDirection: 'row',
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
    justifyContent: 'space-between',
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
  barraMobile: {
    width: 9,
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
