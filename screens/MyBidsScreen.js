// screens/MyBidsScreen.js
import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity } from "react-native";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db, auth } from "../firebaseConfig";

export default function MyBidsScreen({ navigation }) {
  const [myCars, setMyCars] = useState([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;
    const q = query(collection(db, "cars"), where("highestBidderId", "==", user.uid));
    const unsub = onSnapshot(q, (snap) => {
      setMyCars(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Active Bids</Text>
      <FlatList
        data={myCars}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate("BidScreen", { carId: item.id })}
          >
            <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.bid}>Your bid: ${item.currentBid?.toLocaleString()}</Text>
            </View>
            <View style={styles.winningBadge}>
              <Text style={styles.winningText}>Winning</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={{ color: "#9CA3AF", textAlign: "center", marginTop: 40 }}>
            You haven't placed any bids yet.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F1115" },
  header: { fontSize: 24, fontWeight: "800", color: "#fff", padding: 16, paddingBottom: 0 },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: "#1A1E27", borderRadius: 14, padding: 10 },
  thumb: { width: 60, height: 60, borderRadius: 10 },
  title: { color: "#fff", fontWeight: "700", fontSize: 15 },
  bid: { color: "#34D399", marginTop: 4 },
  winningBadge: { backgroundColor: "#34D39922", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  winningText: { color: "#34D399", fontSize: 12, fontWeight: "700" },
});

