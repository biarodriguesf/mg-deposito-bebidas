import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Audio } from "expo-av";
import { listenPedidos, Pedido, updateStatus } from "../../utils/orders";

const STATUS = ["TODOS", "RECEBIDO", "PREPARANDO", "SAIU", "ENTREGUE"];

export default function Admin() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtro, setFiltro] = useState("TODOS");
  const [selected, setSelected] = useState<Pedido | null>(null);

  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [lastCount, setLastCount] = useState(0);

  /* ===================== LISTENER ===================== */
  useEffect(() => {
    const unsub = listenPedidos((data) => {
      // 🔔 detecta novo pedido
      if (data.length > lastCount) {
        playSound();
      }

      setLastCount(data.length);
      setPedidos(data);
    });

    return () => unsub();
  }, [lastCount]);

  async function playSound() {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require("../../assets/new-order.mp3")
      );
      setSound(sound);
      await sound.playAsync();
    } catch (e) {
      console.log("Som não carregou");
    }
  }

  /* ===================== STATUS FLOW ===================== */
  async function nextStatus(item: Pedido) {
    const flow: Record<string, Pedido["status"]> = {
      RECEBIDO: "PREPARANDO",
      PREPARANDO: "SAIU",
      SAIU: "ENTREGUE",
      ENTREGUE: "ENTREGUE",
    };

    const novo = flow[item.status] ?? "RECEBIDO";
    await updateStatus(item.id, novo);
  }

  /* ===================== FILTRO ===================== */
  const pedidosFiltrados = useMemo(() => {
    if (filtro === "TODOS") return pedidos;
    return pedidos.filter((p) => p.status === filtro);
  }, [pedidos, filtro]);

  /* ===================== DASHBOARD ===================== */
  const hoje = new Date().toDateString();

  const pedidosHoje = useMemo(() => {
    return pedidos.filter((p) =>
      new Date(p.data).toDateString() === hoje
    );
  }, [pedidos]);

  const lucroHoje = useMemo(() => {
    return pedidosHoje.reduce(
      (acc, p) => acc + Number(p.total || 0),
      0
    );
  }, [pedidosHoje]);

  function getColor(status: Pedido["status"]) {
    switch (status) {
      case "RECEBIDO":
        return "#ffb300";
      case "PREPARANDO":
        return "#ff6f00";
      case "SAIU":
        return "#1976d2";
      case "ENTREGUE":
        return "#2e7d32";
      default:
        return "#999";
    }
  }

  return (
    <View style={styles.container}>

      {/* ================= DASHBOARD ================= */}
      <View style={styles.dashboard}>
        <Text style={styles.title}>🔥 Painel Admin</Text>

        <View style={styles.row}>
          <View style={styles.box}>
            <Text>Pedidos hoje</Text>
            <Text style={styles.number}>{pedidosHoje.length}</Text>
          </View>

          <View style={styles.box}>
            <Text>Lucro hoje</Text>
            <Text style={styles.number}>
              R$ {lucroHoje.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* ================= FILTRO ================= */}
      <View style={styles.filters}>
        {STATUS.map((s) => (
          <TouchableOpacity
            key={s}
            onPress={() => setFiltro(s)}
            style={[
              styles.filterBtn,
              filtro === s && styles.filterActive,
            ]}
          >
            <Text
              style={{
                color: filtro === s ? "#fff" : "#333",
                fontWeight: "bold",
              }}
            >
              {s}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ================= LISTA ================= */}
      <FlatList
        data={pedidosFiltrados}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => setSelected(item)}
            style={styles.card}
          >
            <Text>📍 {item.endereco}</Text>
            <Text>💰 R$ {Number(item.total || 0).toFixed(2)}</Text>

            <View
              style={[
                styles.status,
                { backgroundColor: getColor(item.status) },
              ]}
            >
              <Text style={{ color: "#fff" }}>{item.status}</Text>
            </View>

            <TouchableOpacity
              style={styles.btn}
              onPress={() => nextStatus(item)}
            >
              <Text style={{ color: "#fff" }}>Avançar</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      {/* ================= MODAL DETALHES ================= */}
      <Modal visible={!!selected} transparent animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalContent}>

            <Text style={styles.title}>Detalhes do Pedido</Text>

            <Text>📍 {selected?.endereco}</Text>
            <Text>💰 R$ {selected?.total}</Text>
            <Text>📦 Status: {selected?.status}</Text>
            <Text>🕒 {selected?.data}</Text>

            <TouchableOpacity
              style={styles.close}
              onPress={() => setSelected(null)}
            >
              <Text style={{ color: "#fff" }}>Fechar</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>
    </View>
  );
}const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f6f6f6", padding: 12 },

  title: { fontSize: 20, fontWeight: "bold", color: "#4A2C2A" },

  dashboard: {
    marginBottom: 10,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  box: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 12,
    margin: 5,
    borderRadius: 10,
  },

  number: {
    fontSize: 18,
    fontWeight: "bold",
  },

  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
  },

  filterBtn: {
    padding: 8,
    backgroundColor: "#ddd",
    margin: 4,
    borderRadius: 8,
  },

  filterActive: {
    backgroundColor: "#4A2C2A",
  },

  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },

  status: {
    alignSelf: "flex-start",
    padding: 6,
    borderRadius: 10,
    marginTop: 5,
  },

  btn: {
    marginTop: 10,
    backgroundColor: "#4A2C2A",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  modal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },

  modalContent: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
  },

  close: {
    marginTop: 15,
    backgroundColor: "#E53935",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
});