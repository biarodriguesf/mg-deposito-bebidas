import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import * as Location from "expo-location";

import { useCart } from "@/context/CartContext";
import { useUser } from "@/context/UserContext";

export default function Perfil() {
  const router = useRouter();

  const cart = useCart();
  const userCtx = useUser();

  const pedidos = Array.isArray(cart?.pedidos) ? cart.pedidos : [];
  const user = userCtx?.user ?? null;

  const nome = user?.nome ?? "Cliente";
  const inicial = nome?.charAt(0)?.toUpperCase() ?? "C";

  const ultimoPedido = pedidos.length > 0 ? pedidos[0] : null;

  // ================= ENDEREÇO =================
  const [cep, setCep] = useState("");
  const [endereco, setEndereco] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [referencia, setReferencia] = useState("");

  // ================= VIA CEP =================
  async function buscarCEP(text: string) {
    const onlyNumbers = text.replace(/\D/g, "");
    setCep(onlyNumbers);

    if (onlyNumbers.length !== 8) return;

    try {
      const res = await fetch(
        `https://viacep.com.br/ws/${onlyNumbers}/json/`
      );
      const data = await res.json();

      if (data.erro) {
        Alert.alert("CEP inválido");
        return;
      }

      setEndereco(
        `${data.logradouro}, ${data.bairro} - ${data.localidade}/${data.uf}`
      );
    } catch {
      Alert.alert("Erro ao buscar CEP");
    }
  }

  // ================= LOCALIZAÇÃO =================
  async function usarLocalizacao() {
    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permissão negada");
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const geo = await Location.reverseGeocodeAsync(location.coords);

      const g = geo[0];

      const enderecoFormatado =
        `${g.street ?? ""}, ${g.streetNumber ?? ""} - ${g.district ?? ""} - ${g.city ?? ""}`;

      setEndereco(enderecoFormatado);

      Linking.openURL(
        `https://www.google.com/maps?q=${encodeURIComponent(
          enderecoFormatado
        )}`
      );
    } catch {
      Alert.alert("Erro ao obter localização");
    }
  }

  function salvarEndereco() {
    if (!endereco) {
      Alert.alert("Preencha o endereço");
      return;
    }

    Alert.alert("Sucesso", "Endereço salvo com sucesso!");
  }

  function logout() {
    Alert.alert("Sair da conta", "Tem certeza?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: () => router.replace("/login"),
      },
    ]);
  }

  return (
    <ScrollView style={styles.container}>

      <Text style={styles.title}>Meu perfil</Text>
      <Text style={styles.subtitle}>Gerencie sua conta</Text>

      {/* USER */}
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{inicial}</Text>
        </View>

        <View>
          <Text style={styles.name}>Olá, {nome}</Text>
          <Text style={styles.info}>Bem-vindo 👋</Text>
        </View>
      </View>

      {/* RESUMO */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Resumo</Text>
        <Text>Pedidos: {pedidos.length}</Text>
      </View>

      {/* PEDIDOS */}
      <View style={styles.pedidosCard}>
        <Text style={styles.summaryTitle}>Meus pedidos</Text>

        {pedidos.length > 0 ? (
          pedidos.map((p) => (
            <View key={String(p.id)} style={styles.pedidoItem}>
              <Text>#{String(p.id).slice(-4)}</Text>
              <Text>R$ {Number(p.total || 0).toFixed(2)}</Text>
            </View>
          ))
        ) : (
          <Text>Nenhum pedido ainda</Text>
        )}
      </View>

      {/* ENDEREÇO */}
      <View style={styles.addressCard}>
        <Text style={styles.summaryTitle}>Meu endereço</Text>

        <TextInput
          placeholder="CEP"
          value={cep}
          onChangeText={buscarCEP}
          keyboardType="numeric"
          style={styles.input}
        />

        <TextInput
          placeholder="Endereço"
          value={endereco}
          onChangeText={setEndereco}
          style={styles.input}
        />

        <TextInput
          placeholder="Número"
          value={numero}
          onChangeText={setNumero}
          style={styles.input}
        />

        <TextInput
          placeholder="Complemento"
          value={complemento}
          onChangeText={setComplemento}
          style={styles.input}
        />

        <TextInput
          placeholder="Referência"
          value={referencia}
          onChangeText={setReferencia}
          style={styles.input}
        />

        <TouchableOpacity
          style={styles.locationBtn}
          onPress={usarLocalizacao}
        >
          <Text style={styles.locationText}>
            📍 Usar localização + mapa
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveBtn} onPress={salvarEndereco}>
          <Text style={styles.saveText}>Salvar endereço</Text>
        </TouchableOpacity>
      </View>

      {/* OPTIONS */}
      <TouchableOpacity
        style={styles.option}
        onPress={() =>
          Alert.alert("Último pedido", ultimoPedido?.endereco ?? "Nenhum")
        }
      >
        <Text>📦 Ver último pedido</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.option}
        onPress={() => router.push("/configuracoes")}
      >
        <Text>⚙️ Configurações</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logout} onPress={logout}>
        <Text style={{ color: "#fff", fontWeight: "bold" }}>
          Sair da conta
        </Text>
      </TouchableOpacity>

    </ScrollView>
  );
}const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#F6F6F6",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#4A2C2A",
  },

  subtitle: {
    color: "#666",
    marginBottom: 12,
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: "center",
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#4A2C2A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "bold",
  },

  name: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#333",
  },

  info: {
    color: "#666",
  },

  summaryCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },

  summaryTitle: {
    fontWeight: "bold",
    color: "#4A2C2A",
    marginBottom: 6,
  },

  pedidosCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },

  pedidoItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingVertical: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },

  addressCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: "#fff",
  },

  locationBtn: {
    backgroundColor: "#B8860B",
    padding: 12,
    borderRadius: 10,
    marginTop: 6,
  },

  locationText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  saveBtn: {
    backgroundColor: "#4A2C2A",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },

  saveText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  option: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },

  logout: {
    backgroundColor: "#E53935",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
});