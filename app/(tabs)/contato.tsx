import React from "react";
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Contato() {
  async function abrirURL(url: string, nome: string) {
    try {
      const supported = await Linking.canOpenURL(url);

      if (!supported) {
        Alert.alert("Erro", `Não foi possível abrir ${nome}`);
        return;
      }

      await Linking.openURL(url);
    } catch {
      Alert.alert("Erro", `Falha ao abrir ${nome}`);
    }
  }

  function abrirWhatsApp() {
    abrirURL("https://wa.me/5521997461462", "WhatsApp");
  }

  function abrirInstagram() {
    abrirURL(
      "https://instagram.com/mgdepositodebebidasrm",
      "Instagram"
    );
  }

  function abrirMapa() {
    abrirURL(
      "https://www.google.com/maps/search/?api=1&query=R.+Pacoval,+208+Rocha+Miranda+RJ",
      "Mapa"
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fale com a gente</Text>

      <Text style={styles.subtitle}>
        MG Depósito de Bebidas • Atendimento rápido
      </Text>

      {/* WHATSAPP */}
      <View style={styles.card}>
        <Text style={styles.label}>WhatsApp</Text>
        <Text style={styles.info}>(21) 99746-1462</Text>

        <TouchableOpacity style={styles.btnPrimary} onPress={abrirWhatsApp}>
          <Text style={styles.btnText}>Chamar no WhatsApp</Text>
        </TouchableOpacity>
      </View>

      {/* INSTAGRAM */}
      <View style={styles.card}>
        <Text style={styles.label}>Instagram</Text>
        <Text style={styles.info}>@mgdepositodebebidasrm</Text>

        <TouchableOpacity style={styles.btnSecondary} onPress={abrirInstagram}>
          <Text style={styles.btnText}>Abrir Instagram</Text>
        </TouchableOpacity>
      </View>

      {/* ENDEREÇO */}
      <View style={styles.card}>
        <Text style={styles.label}>Endereço</Text>
        <Text style={styles.info}>
          R. Pacoval, 208 - Rocha Miranda - RJ{"\n"}
          CEP: 21540-620
        </Text>

        <TouchableOpacity style={styles.btnOutline} onPress={abrirMapa}>
          <Text style={styles.btnTextDark}>Ver no mapa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ===================== STYLE PROFISSIONAL ===================== */

const COLORS = {
  primary: "#4A2C2A",
  accent: "#B8860B",
  bg: "#F6F6F6",
  card: "#FFFFFF",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    padding: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  subtitle: {
    fontSize: 13,
    color: "#666",
    marginBottom: 20,
  },

  card: {
    backgroundColor: COLORS.card,
    padding: 18,
    borderRadius: 16,
    marginBottom: 14,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  label: {
    fontSize: 15,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  info: {
    marginTop: 6,
    fontSize: 13,
    color: "#555",
  },

  btnPrimary: {
    marginTop: 12,
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  btnSecondary: {
    marginTop: 12,
    backgroundColor: COLORS.accent,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  btnOutline: {
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },

  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },

  btnTextDark: {
    color: COLORS.primary,
    fontWeight: "bold",
  },
});