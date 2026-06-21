import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useCart } from "../../context/CartContext";

const CATEGORIES = [
  "Todos",
  "Cerveja",
  "Refrigerante",
  "Água",
  "Destilados",
];

const PRODUCTS = [
  { id: "1", nome: "Heineken 350ml", preco: 5.99, categoria: "Cerveja" },
  { id: "2", nome: "Budweiser 350ml", preco: 5.49, categoria: "Cerveja" },
  { id: "3", nome: "Skol 350ml", preco: 4.49, categoria: "Cerveja" },
  { id: "4", nome: "Brahma 350ml", preco: 4.29, categoria: "Cerveja" },

  { id: "5", nome: "Coca-Cola 2L", preco: 9.99, categoria: "Refrigerante" },
  { id: "6", nome: "Guaraná 2L", preco: 8.99, categoria: "Refrigerante" },

  { id: "7", nome: "Água Mineral 500ml", preco: 2.99, categoria: "Água" },
  { id: "8", nome: "Água Mineral 1.5L", preco: 3.99, categoria: "Água" },

  { id: "9", nome: "Vodka Smirnoff", preco: 29.99, categoria: "Destilados" },
];

export default function Home() {
  const { adicionar, remover, itens, total } = useCart();
  const [selected, setSelected] = useState("Todos");

  // 🔥 NOVO: estado da busca
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list =
      selected === "Todos"
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.categoria === selected);

    // 🔥 filtro de busca
    if (search.trim().length > 0) {
      list = list.filter((p) =>
        p.nome.toLowerCase().includes(search.toLowerCase())
      );
    }

    return list;
  }, [selected, search]);

  const quantidade = useMemo(() => {
    return itens.reduce((sum, i) => sum + i.quantidade, 0);
  }, [itens]);

  function getQtd(id: string) {
    const item = itens.find((i) => i.id === id);
    return item?.quantidade || 0;
  }

  function handleAdd(item: any) {
    adicionar({
      id: item.id,
      nome: item.nome,
      preco: item.preco,
    });
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <Text style={styles.title}>MG DEPÓSITO DE BEBIDAS</Text>
      <Text style={styles.subtitle}>
        Bebidas geladas direto pra sua casa
      </Text>

      {/* 🔥 BUSCA */}
      <TextInput
        placeholder="🔎 Buscar produtos"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      {/* CATEGORIAS */}
      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={(i) => i}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catContainer}
        renderItem={({ item }) => {
          const active = selected === item;

          return (
            <TouchableOpacity
              onPress={() => setSelected(item)}
              style={[
                styles.cat,
                active && styles.catActive,
              ]}
            >
              <Text
                style={[
                  styles.catText,
                  active && styles.catTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      {/* PRODUTOS */}
      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingBottom: 120 }}
        renderItem={({ item }) => {
          const qtd = getQtd(item.id);

          return (
            <View style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.nome}</Text>
                <Text style={styles.price}>
                  R$ {item.preco.toFixed(2)}
                </Text>
              </View>

              {qtd === 0 ? (
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => handleAdd(item)}
                >
                  <Text style={styles.addText}>Adicionar</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.qtyBox}>
                  <TouchableOpacity onPress={() => remover(item.id)}>
                    <Text style={styles.qtyBtn}>-</Text>
                  </TouchableOpacity>

                  <Text style={styles.qty}>{qtd}</Text>

                  <TouchableOpacity onPress={() => handleAdd(item)}>
                    <Text style={styles.qtyBtn}>+</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
      />

      {/* SACOLA */}
      {quantidade > 0 && (
        <TouchableOpacity
          style={styles.cart}
          onPress={() => router.push("/(tabs)/carrinho")}
        >
          <Text style={styles.cartText}>
            Ver sacola ({quantidade})
          </Text>

          <Text style={styles.cartTotal}>
            R$ {total.toFixed(2)}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const COLORS = {
  primary: "#4A2C2A",
  accent: "#B8860B",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  subtitle: {
    color: "#666",
    marginBottom: 10,
  },

  /* 🔥 SEARCH */
  search: {
    backgroundColor: "#F3F3F3",
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
  },

  catContainer: {
    paddingVertical: 8,
  },

  cat: {
    paddingHorizontal: 10,
    height: 28,
    marginRight: 6,
    backgroundColor: "#eee",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  catActive: {
    backgroundColor: COLORS.primary,
  },

  catText: {
    fontSize: 11,
    color: "#444",
  },

  catTextActive: {
    color: "#fff",
  },

  card: {
    flexDirection: "row",
    padding: 12,
    backgroundColor: "#F6F6F6",
    borderRadius: 12,
    marginTop: 8,
    alignItems: "center",
  },

  name: {
    fontWeight: "bold",
    color: COLORS.primary,
  },

  price: {
    marginTop: 3,
    color: "#444",
  },

  addBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },

  addText: {
    color: "#fff",
    fontWeight: "bold",
  },

  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  qtyBtn: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    paddingHorizontal: 6,
  },

  qty: {
    color: "#fff",
    marginHorizontal: 6,
    fontWeight: "bold",
  },

  cart: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cartText: {
    color: "#fff",
    fontWeight: "bold",
  },

  cartTotal: {
    color: "#fff",
    fontWeight: "bold",
  },
});