import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useCart } from "../context/CartContext";

export default function CartFloatingButton() {
  const { itens, total } = useCart();

  const quantidade = itens.reduce(
    (sum, item) => sum + item.quantidade,
    0
  );

  if (quantidade === 0) return null;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => router.push("/(tabs)/carrinho")}
    >
      {/* badge */}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{quantidade}</Text>
      </View>

      {/* info */}
      <View style={styles.info}>
        <Text style={styles.text}>Ver sacola</Text>
        <Text style={styles.sub}>
          R$ {Number(total).toFixed(2)}
        </Text>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const COLORS = {
  primary: "#4A2C2A",
  accent: "#B8860B",
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,

    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 18,

    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },

  badge: {
    backgroundColor: COLORS.accent,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  badgeText: {
    color: "#fff",
    fontWeight: "bold",
  },

  info: {
    flex: 1,
  },

  text: {
    color: "#fff",
    fontWeight: "bold",
  },

  sub: {
    color: "#fff",
    opacity: 0.9,
    fontSize: 12,
  },

  arrow: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },
});