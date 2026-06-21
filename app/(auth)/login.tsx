import React, { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";

export default function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  async function handleCadastro() {
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      Alert.alert("Atenção", "Preencha todos os campos");
      return;
    }

    try {
      await AsyncStorage.setItem("@mg_user", JSON.stringify({
        nome,
        email,
      }));

      Alert.alert("Sucesso", "Conta criada com sucesso!");
      setMode("login");
      setNome("");
      setEmail("");
      setSenha("");
    } catch (err) {
      Alert.alert("Erro", "Não foi possível criar a conta.");
    }
  }

  function handleLogin() {
    if (!email.trim() || !senha.trim()) {
      Alert.alert("Atenção", "Preencha e-mail e senha");
      return;
    }

    router.replace("/(tabs)/home");
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* LOGO */}
      <Image
        source={require("../../assets/images/logo-mg.png")}
        style={styles.logo}
      />

      <Text style={styles.title}>MG DEPÓSITO DE BEBIDAS</Text>
      <Text style={styles.subtitle}>
        Peça bebidas sem sair de casa 🍺
      </Text>

      {/* CARD */}
      <View style={styles.card}>
        {mode === "login" ? (
          <>
            <Text style={styles.label}>Entrar</Text>

            <TextInput
              placeholder="E-mail"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              placeholderTextColor="#999"
            />

            <TextInput
              placeholder="Senha"
              secureTextEntry
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              placeholderTextColor="#999"
            />

            <TouchableOpacity style={styles.button} onPress={handleLogin}>
              <Text style={styles.buttonText}>ENTRAR</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setMode("register")}>
              <Text style={styles.link}>Criar conta</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.label}>Criar conta</Text>

            <TextInput
              placeholder="Nome"
              style={styles.input}
              value={nome}
              onChangeText={setNome}
              placeholderTextColor="#999"
            />

            <TextInput
              placeholder="E-mail"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              placeholderTextColor="#999"
            />

            <TextInput
              placeholder="Senha"
              secureTextEntry
              style={styles.input}
              value={senha}
              onChangeText={setSenha}
              placeholderTextColor="#999"
            />

            <TouchableOpacity style={styles.button} onPress={handleCadastro}>
              <Text style={styles.buttonText}>CRIAR CONTA</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setMode("login")}
            >
              <Text style={styles.backButtonText}>
                ← Voltar para login
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const COLORS = {
  bg: "#FFFFFF",
  primary: "#4A2C2A",
  secondary: "#6B4A2D",
  accent: "#B8860B",
  input: "#F3F3F3",
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },

  logo: {
    width: 140,
    height: 140,
    resizeMode: "contain",
    marginBottom: 10,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: COLORS.primary,
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.secondary,
    marginBottom: 20,
    textAlign: "center",
  },

  card: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    elevation: 4,
  },

  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 15,
    color: COLORS.primary,
  },

  input: {
    height: 50,
    backgroundColor: COLORS.input,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },

  button: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 5,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },

  link: {
    textAlign: "center",
    marginTop: 15,
    color: COLORS.primary,
    fontWeight: "600",
  },

  backButton: {
    marginTop: 15,
    alignItems: "center",
    paddingVertical: 10,
  },

  backButtonText: {
    color: COLORS.primary,
    fontWeight: "600",
    fontSize: 14,
  },
});