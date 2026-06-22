// screens/BidScreen.js
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  doc,
  onSnapshot,
  runTransaction,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { db, auth } from "../firebaseConfig";

const EXTENSION_WINDOW_MS = 30 * 1000; // if a bid lands within last 30s...
const EXTENSION_AMOUNT_MS = 30 * 1000; // ...push the deadline out by 30s
const MIN_INCREMENT = 100; // minimum raise allowed per bid

export default function BidScreen({ route, navigation }) {
  const { carId } = route.params;
  const [car, setCar] = useState(null);
  const [bids, setBids] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [placingBid, setPlacingBid] = useState(false);
  const tickRef = useRef(null);

  // Live car doc listener
  useEffect(() => {
    const unsub = onSnapshot(doc(db, "cars", carId), (snap) => {
      if (snap.exists()) setCar({ id: snap.id, ...snap.data() });
    });
    return unsub;
  }, [carId]);

  // Live bid history listener (most recent 25 bids)
  useEffect(() => {
    const q = query(
      collection(db, "cars", carId, "bids"),
      orderBy("timestamp", "desc"),
      limit(25)
    );
    const unsub = onSnapshot(q, (snap) => {
      setBids(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, [carId]);

  // Countdown ticker
  useEffect(() => {
    if (!car?.endTime) return;
    const endMs = car.endTime.toMillis ? car.endTime.toMillis() : car.endTime;

    const tick = () => setTimeLeft(Math.max(0, endMs - Date.now()));
    tick();
    tickRef.current = setInterval(tick, 1000);
    return () => clearInterval(tickRef.current);
  }, [car?.endTime]);

  const placeBid = async (raiseAmount) => {
    if (!car) return;
    const user = auth.currentUser;
    if (!user) return;

    setPlacingBid(true);
    const carRef = doc(db, "cars", carId);

    try {
      await runTransaction(db, async (transaction) => {
        const carSnap = await transaction.get(carRef);
        if (!carSnap.exists()) throw new Error("Car not found");
        const data = carSnap.data();

        const endMs = data.endTime.toMillis ? data.endTime.toMillis() : data.endTime;
        const now = Date.now();

        if (now >= endMs) throw new Error("Auction has already ended");
        if (data.highestBidderId === user.uid) {
          throw new Error("You're already the highest bidder");
        }

        const newBid = data.currentBid + raiseAmount;

        // Anti-snipe rule: extend the clock if bid comes in near the end
        let newEndTime = endMs;
        if (endMs - now < EXTENSION_WINDOW_MS) {
          newEndTime = now + EXTENSION_AMOUNT_MS;
        }

        transaction.update(carRef, {
          currentBid: newBid,
          highestBidderId: user.uid,
          highestBidderName: user.displayName || user.email,
          endTime: Timestamp.fromMillis(newEndTime),
        });
      });

      // Log the bid in the subcollection (outside transaction is fine for history)
      await addDoc(collection(db, "cars", carId, "bids"), {
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || auth.currentUser.email,
        amount: car.currentBid + raiseAmount,
        timestamp: serverTimestamp(),
      });
    } catch (err) {
      Alert.alert("Bid failed", err.message);
    } finally {
      setPlacingBid(false);
    }
  };

  if (!car) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>Loading auction...</Text>
      </View>
    );
  }

  const ended = timeLeft <= 0;
  const totalSec = Math.floor(timeLeft / 1000);
  const mm = Math.floor(totalSec / 60);
  const ss = totalSec % 60;
  const isHighestBidder = car.highestBidderId === auth.currentUser?.uid;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: "#0F1115" }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={{ color: "#fff", fontSize: 16 }}>{"< Back"}</Text>
      </TouchableOpacity>

      <Image source={{ uri: car.imageUrl }} style={styles.image} />

      <View style={styles.infoBlock}>
        <Text style={styles.title}>{car.title}</Text>
        <Text style={styles.desc}>{car.description}</Text>

        <View style={[styles.timerBanner, ended && styles.timerEndedBanner]}>
          <Text style={styles.timerBigText}>
            {ended ? "Auction Ended" : `${mm}m ${ss.toString().padStart(2, "0")}s left`}
          </Text>
        </View>

        <View style={styles.bidRow}>
          <View>
            <Text style={styles.bidLabel}>Current Bid</Text>
            <Text style={styles.bidAmount}>${car.currentBid?.toLocaleString()}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.bidLabel}>Highest Bidder</Text>
            <Text style={[styles.bidderName, isHighestBidder && { color: "#34D399" }]}>
              {isHighestBidder ? "You" : car.highestBidderName || "—"}
            </Text>
          </View>
        </View>

        {!ended && (
          <View style={styles.bidButtonsRow}>
            {[MIN_INCREMENT, MIN_INCREMENT * 5, MIN_INCREMENT * 10].map((inc) => (
              <TouchableOpacity
                key={inc}
                style={styles.bidButton}
                disabled={placingBid || isHighestBidder}
                onPress={() => placeBid(inc)}
              >
                <Text style={styles.bidButtonText}>+${inc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <Text style={styles.historyHeader}>Live Bid Feed</Text>
      <FlatList
        data={bids}
        keyExtractor={(item) => item.id}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        renderItem={({ item }) => (
          <View style={styles.bidHistoryRow}>
            <Text style={styles.historyName}>{item.userName}</Text>
            <Text style={styles.historyAmount}>${item.amount?.toLocaleString()}</Text>
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0F1115" },
  backBtn: { padding: 16, paddingTop: 50 },
  image: { width: "100%", height: 220 },
  infoBlock: { padding: 16 },
  title: { fontSize: 22, fontWeight: "800", color: "#fff" },
  desc: { color: "#9CA3AF", marginTop: 4, marginBottom: 14 },
  timerBanner: { backgroundColor: "#F59E0B22", borderRadius: 12, padding: 12, alignItems: "center", marginBottom: 14 },
  timerEndedBanner: { backgroundColor: "#EF444422" },
  timerBigText: { color: "#F59E0B", fontWeight: "700", fontSize: 16 },
  bidRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  bidLabel: { color: "#9CA3AF", fontSize: 12, marginBottom: 4 },
  bidAmount: { color: "#34D399", fontSize: 26, fontWeight: "800" },
  bidderName: { color: "#fff", fontSize: 16, fontWeight: "600" },
  bidButtonsRow: { flexDirection: "row", gap: 10 },
  bidButton: { flex: 1, backgroundColor: "#3B82F6", borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  bidButtonText: { color: "#fff", fontWeight: "700" },
  historyHeader: { color: "#fff", fontWeight: "700", fontSize: 15, paddingHorizontal: 16, marginBottom: 8 },
  bidHistoryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottomColor: "#1E2530", borderBottomWidth: 1 },
  historyName: { color: "#D1D5DB" },
  historyAmount: { color: "#34D399", fontWeight: "600" },
});

