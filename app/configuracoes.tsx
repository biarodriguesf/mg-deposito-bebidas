import { StyleSheet, Text, View } from "react-native";

export default function Configuracoes() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>⚙️ Configurações</Text>
      <Text style={styles.text}>
        Ajuste suas preferências do aplicativo.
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