// screens/CarListScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { db } from "../firebaseConfig";

function useCountdown(endTime) {
  const [timeLeft, setTimeLeft] = useState(endTime - Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(Math.max(0, endTime - Date.now()));
    }, 1000);
    return () => clearInterval(interval);
  }, [endTime]);

  const totalSec = Math.floor(timeLeft / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return { timeLeft, label: `${m}m ${s.toString().padStart(2, "0")}s` };
}

function CarCard({ car, onPress }) {
  const endTimeMs = car.endTime?.toMillis ? car.endTime.toMillis() : car.endTime;
  const { timeLeft, label } = useCountdown(endTimeMs);
  const ended = timeLeft <= 0;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(car)} activeOpacity={0.85}>
      <Image source={{ uri: car.imageUrl }} style={styles.image} />
      <View style={styles.cardBody}>
        <Text style={styles.carTitle}>{car.title}</Text>
        <View style={styles.row}>
          <Text style={styles.bidLabel}>Current bid</Text>
          <Text style={styles.bidValue}>${car.currentBid?.toLocaleString()}</Text>
        </View>
        <View style={[styles.timerPill, ended && styles.timerEnded]}>
          <Text style={styles.timerText}>{ended ? "Auction ended" : label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function CarListScreen({ navigation }) {
  const [cars, setCars] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "cars"), orderBy("endTime", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      setCars(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Live Auctions</Text>
      <FlatList
        data={cars}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 14 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setRefreshing(false)} />}
        renderItem={({ item }) => (
          <CarCard car={item} onPress={(car) => navigation.navigate("BidScreen", { carId: car.id })} />
        )}
        ListEmptyComponent={
          <Text style={{ color: "#9CA3AF", textAlign: "center", marginTop: 40 }}>
            No cars listed yet. Add some in Firestore under the "cars" collection.
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F1115" },
  header: { fontSize: 24, fontWeight: "800", color: "#fff", padding: 16, paddingBottom: 0 },
  card: { backgroundColor: "#1A1E27", borderRadius: 16, overflow: "hidden" },
  image: { width: "100%", height: 170 },
  cardBody: { padding: 14 },
  carTitle: { fontSize: 17, fontWeight: "700", color: "#fff", marginBottom: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  bidLabel: { color: "#9CA3AF", fontSize: 13 },
  bidValue: { color: "#34D399", fontSize: 16, fontWeight: "700" },
  timerPill: { backgroundColor: "#F59E0B22", alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  timerEnded: { backgroundColor: "#EF444422" },
  timerText: { color: "#F59E0B", fontWeight: "600", fontSize: 12 },
});

