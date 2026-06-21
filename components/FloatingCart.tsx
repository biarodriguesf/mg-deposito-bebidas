import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { useCart } from "../context/CartContext";

export default function FloatingCart() {
  const { itens } = useCart();

  const quantidade = itens.reduce((sum, i) => sum + i.quantidade, 0);

  if (quantidade === 0) return null;

  return (
    <TouchableOpacity
      style={styles.fab}
      onPress={() => router.push("/(tabs)/carrinho")}
    >
      <Text style={styles.text}>🛒 {quantidade}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#4A2C2A",
    padding: 15,
    borderRadius: 30,
    elevation: 5,
  },

  text: {
    color: "#fff",
    fontWeight: "bold",
  },
});