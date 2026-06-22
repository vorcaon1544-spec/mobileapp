// screens/ProfileScreen.js
import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function ProfileScreen() {
  const user = auth.currentUser;

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: () => signOut(auth) },
    ]);
  };

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: user?.photoURL || "https://img.icons8.com/color/96/user-male-circle--v1.png" }}
        style={styles.avatar}
      />
      <Text style={styles.name}>{user?.displayName || "Anonymous Bidder"}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F1115", alignItems: "center", paddingTop: 80 },
  avatar: { width: 100, height: 100, borderRadius: 50, marginBottom: 16 },
  name: { color: "#fff", fontSize: 20, fontWeight: "700" },
  email: { color: "#9CA3AF", marginTop: 4, marginBottom: 40 },
  logoutButton: { backgroundColor: "#EF444422", paddingVertical: 12, paddingHorizontal: 28, borderRadius: 10 },
  logoutText: { color: "#EF4444", fontWeight: "700" },
});

