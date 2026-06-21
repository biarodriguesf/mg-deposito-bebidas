import { StyleSheet, Text, View } from "react-native";

export default function Enderecos() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>📍 Meus Endereços</Text>
      <Text style={styles.text}>
        Aqui você vai salvar seus endereços de entrega.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F6F6F6",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#4A2C2A",
    marginBottom: 10,
  },
  text: {
    color: "#666",
  },
});