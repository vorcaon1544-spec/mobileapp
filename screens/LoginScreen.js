// screens/LoginScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ImageBackground,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      Alert.alert("Missing info", "Please enter both email and password.");
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      } else {
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      }
    } catch (err) {
      Alert.alert(
        isSignUp ? "Sign Up Failed" : "Login Failed",
        err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={{
        uri: "https://images.pexels.com/photos/17377384/pexels-photo-17377384/free-photo-of-super-car-wallpaper.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
      }}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Image
            source={{
              uri: "log.png",
            }}
            style={styles.logo}
          />

          <Text style={styles.title}>HyperBid</Text>
          <Text style={styles.subtitle}>Find. Bid. Own.</Text>

          <View style={styles.card}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#BDBDBD"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#BDBDBD"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#000000" />
              ) : (
                <Text style={styles.submitText}>
                  {isSignUp ? "Create Account" : "Log In"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIsSignUp(!isSignUp)}
              style={{ marginTop: 20 }}
            >
              <Text style={styles.switchText}>
                {isSignUp
                  ? "Already have an account? Log In"
                  : "New here? Create an account"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.82)",
  },

  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  logo: {
    width: 100,
    height: 100,
    marginBottom: 15,
  },

  title: {
    fontSize: 38,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 2,
    textShadowColor: "rgba(255,255,255,0.4)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },

  subtitle: {
    fontSize: 15,
    color: "#E5E5E5",
    marginBottom: 30,
    fontStyle: "italic",
    letterSpacing: 1,
  },

  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "rgba(15,15,15,0.92)",
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  input: {
    backgroundColor: "#111111",
    color: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#FFFFFF",
  },

  submitButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 6,
  },

  submitText: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "800",
  },

  switchText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 14,
  },
});