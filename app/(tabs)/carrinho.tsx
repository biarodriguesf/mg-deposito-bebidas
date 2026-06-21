import React, { useState } from "react";
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import * as Clipboard from "expo-clipboard";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import MapView, { Marker } from "react-native-maps";
import { useCart } from "../../context/CartContext";

export default function Carrinho() {
  const { itens = [], adicionar, remover, total = 0, limpar } = useCart();
  const router = useRouter();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [cep, setCep] = useState("");
  const [endereco, setEndereco] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [referencia, setReferencia] = useState("");

  const [pagamento, setPagamento] = useState<"PIX" | "DINHEIRO" | "CARTÃO" | null>(null);

  const [showMap, setShowMap] = useState(false);
  const [coords, setCoords] = useState<any>(null);

  function voltarEntrega() {
    setCep("");
    setEndereco("");
    setNumero("");
    setComplemento("");
    setReferencia("");
    setShowMap(false);
    setCoords(null);
    setStep(1);
  }

  async function buscarCEP(valor: string) {
    try {
      const clean = (valor || "").replace(/\D/g, "");
      setCep(clean);

      if (clean.length !== 8) return;

      const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
      const data = await res.json();

      if (!data || data.erro) {
        Alert.alert("CEP inválido");
        return;
      }

      setEndereco(
        `${data.logradouro ?? ""}, ${data.bairro ?? ""}, ${data.localidade ?? ""}`
      );
    } catch {
      Alert.alert("Erro ao buscar CEP");
    }
  }

  async function usarLocalizacao() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permissão negada");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setCoords({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      setShowMap(true);
    } catch {
      Alert.alert("Erro ao abrir mapa");
    }
  }

  async function confirmarLocalizacao() {
    try {
      if (!coords) return;

      const geo = await Location.reverseGeocodeAsync(coords);
      const g = geo[0];

      setEndereco(`${g.street ?? ""}, ${g.district ?? ""}, ${g.city ?? ""}`);
      setShowMap(false);
    } catch {
      Alert.alert("Erro ao obter endereço");
    }
  }

  async function finalizar() {
    try {
      if (!itens || itens.length === 0) {
        Alert.alert("Carrinho vazio");
        return;
      }

      if (!endereco || !numero) {
        Alert.alert("Preencha o endereço corretamente");
        return;
      }

      const enderecoFinal =
        `${endereco}, Nº ${numero}` +
        (complemento ? `, ${complemento}` : "") +
        (referencia ? ` - ${referencia}` : "");

      const texto =
        "🛵 MG DEPÓSITO DE BEBIDAS\n\n" +
        itens
          .map(
            (i) =>
              `• ${i?.nome ?? "Produto"} x${i?.quantidade ?? 1} - R$ ${Number(
                i?.preco ?? 0
              ).toFixed(2)}`
          )
          .join("\n") +
        `\n\n📍 ENDEREÇO:\n${enderecoFinal}` +
        `\n\n💰 PAGAMENTO: ${pagamento ?? "Não selecionado"}` +
        `\n💰 TOTAL: R$ ${Number(total).toFixed(2)}`;

      const url =
        "https://wa.me/5521997461462?text=" + encodeURIComponent(texto);

      Linking.openURL(url);

      setTimeout(() => {
        limpar();
        setStep(1);
      }, 500);
    } catch {
      Alert.alert("Erro ao finalizar pedido");
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container}>

        {/* ================= SACOLA ================= */}
        {step === 1 && (
          <View>
            <View style={styles.topBar}>
              <Text style={styles.title}>SACOLA</Text>

              <TouchableOpacity onPress={limpar} style={styles.clearBtn}>
                <Text style={styles.clearText}>Limpar sacola</Text>
              </TouchableOpacity>
            </View>

            {itens?.map((item, index) => (
              <View key={item?.id ?? index} style={styles.card}>
                <View style={styles.itemRow}>
                  <Text style={styles.name}>{item?.nome ?? "Produto"}</Text>

                  <TouchableOpacity
                    onPress={() => remover(item.id)}
                    style={styles.removeBtn}
                  >
                    <Text style={styles.removeText}>Remover</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.row}>
                  <TouchableOpacity onPress={() => remover(item.id)}>
                    <Text style={styles.qtyBtn}>-</Text>
                  </TouchableOpacity>

                  <Text style={styles.qty}>{item?.quantidade ?? 1}</Text>

                  <TouchableOpacity onPress={() => adicionar(item)}>
                    <Text style={styles.qtyBtn}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <Text style={styles.total}>R$ {Number(total).toFixed(2)}</Text>

            <TouchableOpacity
              style={styles.addMoreBtn}
              onPress={() => router.push("/(tabs)/home")}
            >
              <Text style={styles.btnText}>ADICIONAR MAIS ITENS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => setStep(2)}
            >
              <Text style={styles.btnText}>CONTINUAR</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= ENDEREÇO ================= */}
        {step === 2 && (
          <View>
            <View style={styles.header}>
              <TouchableOpacity onPress={voltarEntrega}>
                <Text style={styles.backArrow}>‹</Text>
              </TouchableOpacity>

              <Text style={styles.title}>ENDEREÇO PARA ENTREGA</Text>
            </View>

            <TextInput placeholder="CEP" value={cep} onChangeText={buscarCEP} style={styles.input} />
            <TextInput placeholder="Endereço" value={endereco} onChangeText={setEndereco} style={styles.input} />
            <TextInput placeholder="Número" value={numero} onChangeText={setNumero} style={styles.input} />
            <TextInput placeholder="Complemento" value={complemento} onChangeText={setComplemento} style={styles.input} />
            <TextInput placeholder="Ponto de referência" value={referencia} onChangeText={setReferencia} style={styles.input} />

            <TouchableOpacity style={styles.locationBtn} onPress={usarLocalizacao}>
              <Text style={styles.btnText}>📍 USAR LOCALIZAÇÃO</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.primaryBtn} onPress={() => setStep(3)}>
              <Text style={styles.btnText}>CONTINUAR</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= REVISAR ================= */}
        {step === 3 && (
          <View>
            <View style={styles.reviewHeader}>
              <TouchableOpacity onPress={() => setStep(2)} style={styles.backCircle}>
                <Text style={styles.backArrow}>‹</Text>
              </TouchableOpacity>

              <Text style={styles.reviewTitle}>REVISAR PEDIDO</Text>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.sectionTitle}>Produtos</Text>

              {itens.map((i, index) => (
                <Text key={i.id ?? index} style={styles.reviewText}>
                  • {i?.nome ?? "Produto"} x{i?.quantidade ?? 1}
                </Text>
              ))}
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.sectionTitle}>Entrega</Text>
              <Text style={styles.reviewText}>
                {endereco}, Nº {numero}
              </Text>
            </View>

            <Text style={styles.total}>R$ {Number(total).toFixed(2)}</Text>

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => setStep(4)}
            >
              <Text style={styles.btnText}>FAZER PEDIDO</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ================= CHECKOUT PROFISSIONAL ================= */}
        {step === 4 && (
          <View>
            <View style={styles.reviewHeader}>
              <TouchableOpacity onPress={() => setStep(3)} style={styles.backCircle}>
                <Text style={styles.backArrow}>‹</Text>
              </TouchableOpacity>

              <Text style={styles.reviewTitle}>FINALIZAR PEDIDO</Text>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.sectionTitle}>Forma de Pagamento</Text>

              <View style={styles.paymentBox}>
                {[
                  { key: "PIX", icon: "⚡" },
                  { key: "DINHEIRO", icon: "💵" },
                  { key: "CARTÃO", icon: "💳" },
                ].map((p) => (
                  <TouchableOpacity
                    key={p.key}
                    onPress={() => setPagamento(p.key as any)}
                    style={[
                      styles.paymentBtn,
                      pagamento === p.key && styles.paymentBtnActive,
                    ]}
                  >
                    <Text style={styles.paymentIcon}>{p.icon}</Text>
                    <Text style={[styles.paymentText, pagamento === p.key && styles.paymentTextActive]}>
                      {p.key}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {pagamento === "PIX" && (
                <View style={styles.pixBox}>
                  <Text style={styles.pixText}>Chave PIX:</Text>
                  <Text style={styles.pixKey}>MGDEP-21997461462</Text>

                  <TouchableOpacity
                    style={styles.copyBtn}
                    onPress={async () => {
                      await Clipboard.setStringAsync("MGDEP-21997461462");
                      Alert.alert("PIX copiado!");
                    }}
                  >
                    <Text style={styles.copyText}>COPIAR CHAVE PIX</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <TouchableOpacity style={styles.successBtn} onPress={finalizar}>
              <Text style={styles.btnText}>FINALIZAR PEDIDO</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>

      <Modal visible={showMap} animationType="slide">
        <View style={{ flex: 1 }}>
          {coords && (
            <MapView
              style={{ flex: 1 }}
              initialRegion={{
                latitude: coords.latitude,
                longitude: coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
            >
              <Marker
                draggable
                coordinate={coords}
                onDragEnd={(e) => setCoords(e.nativeEvent.coordinate)}
              />
            </MapView>
          )}

          <TouchableOpacity style={styles.confirmMap} onPress={confirmarLocalizacao}>
            <Text style={styles.btnText}>CONFIRMAR LOCALIZAÇÃO</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    backgroundColor: "#F7F7F7",
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4A2C2A",
  },

  clearBtn: {
    backgroundColor: "#fff",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },

  clearText: {
    color: "#B8860B",
    fontWeight: "bold",
    fontSize: 12,
  },

  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 2,
  },

  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  name: {
    fontWeight: "bold",
    color: "#333",
  },

  removeBtn: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },

  removeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#C62828",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },

  qtyBtn: {
    fontSize: 22,
    color: "#B8860B",
    paddingHorizontal: 10,
    fontWeight: "bold",
  },

  qty: {
    fontWeight: "bold",
    color: "#333",
  },

  total: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 10,
    color: "#000",
  },

  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#eee",
  },

  primaryBtn: {
    backgroundColor: "#4A2C2A",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  locationBtn: {
    backgroundColor: "#B8860B",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  successBtn: {
    backgroundColor: "#2E7D32",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  backArrow: {
    fontSize: 28,
    marginRight: 10,
    color: "#4A2C2A",
    fontWeight: "bold",
  },

  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  backCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    elevation: 4,
  },

  reviewTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4A2C2A",
  },

  reviewCard: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 2,
  },

  sectionTitle: {
    fontWeight: "bold",
    color: "#B8860B",
    marginBottom: 6,
  },

  reviewText: {
    color: "#333",
    marginBottom: 3,
  },

  confirmMap: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#4A2C2A",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  addMoreBtn: {
    backgroundColor: "#B8860B",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  // =========================
  // CHECKOUT PROFISSIONAL
  // =========================

  paymentBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 10,
  },

  paymentBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: "#F5F5F5",
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },

  paymentBtnActive: {
    backgroundColor: "#B8860B",
    borderColor: "#B8860B",
  },

  paymentText: {
    fontWeight: "bold",
    color: "#333",
    marginTop: 4,
  },

  paymentTextActive: {
    color: "#fff",
  },

  paymentIcon: {
    fontSize: 18,
  },

  pixBox: {
    marginTop: 15,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },

  pixText: {
    fontSize: 13,
    color: "#666",
    marginBottom: 4,
  },

  pixKey: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2E7D32",
    marginBottom: 10,
  },

  copyBtn: {
    backgroundColor: "#2E7D32",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },

  copyText: {
    color: "#fff",
    fontWeight: "bold",
  },
});