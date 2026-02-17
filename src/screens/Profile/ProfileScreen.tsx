
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface User {
  name: string;
  email: string;
  createdAt?: string;
}

const ProfileScreen = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await AsyncStorage.getItem("user");
        if (userData) {
          setUser(JSON.parse(userData));
        } else {
          // fallback dummy user (demo)
          setUser({
            name: "John Doe",
            email: "divateakash21@gmail.com",
            createdAt: "2024-01-01T00:00:00Z",
          });
        }
      } catch (err) {
        console.error("Failed to load user:", err);
      }
    };
    loadUser();
  }, []);

  const handleLogout = async () => {
    Alert.alert("Confirm Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem("token");
          await AsyncStorage.removeItem("user");
          // 👉 Add navigation reset here if using react-navigation
          Alert.alert("Logged out", "You have been logged out.");
        },
      },
    ]);
  };

  const handleSettings = () => {
    Alert.alert("Settings", "Open Settings & Preferences page.");
  };

  const handleExportData = () => {
    Alert.alert("Export Data", "Data export started...");
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.name ? user.name[0].toUpperCase() : "?"}
          </Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={styles.name}>{user?.name || "Loading..."}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.joined}>
            Joined{" "}
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString()
              : "Unknown"}
          </Text>
        </View>
      </View>

      {/* Health Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Stats Overview</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>12</Text>
            <Text style={styles.statLabel}>Recordings</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>8</Text>
            <Text style={styles.statLabel}>Analyses</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>2h 25m</Text>
            <Text style={styles.statLabel}>Time Spent</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>Active</Text>
            <Text style={styles.statLabel}>2 hours ago</Text>
          </View>
        </View>
      </View>

      {/* Recent Activities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activities</Text>
        {[
          { label: "Heart Recording", time: "2 hours ago" },
          { label: "Analysis", time: "1 day ago" },
          { label: "Lung Recording", time: "2 days ago" },
          { label: "Heart Analysis", time: "3 days ago" },
        ].map((activity, index) => (
          <View key={index} style={styles.activityRow}>
            <View>
              <Text style={styles.activityLabel}>{activity.label}</Text>
              <Text style={styles.activityTime}>{activity.time}</Text>
            </View>
            <Text style={styles.activityStatus}>completed</Text>
          </View>
        ))}
      </View>

      {/* Account Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Settings</Text>
        <TouchableOpacity style={styles.option} onPress={handleSettings}>
          <Text style={styles.optionText}>Settings & Preferences</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.option} onPress={handleExportData}>
          <Text style={styles.optionText}>Export Data</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerTitle}>Airpulse</Text>
        <Text style={styles.footerText}>Version 1.0.0</Text>
        <Text style={styles.footerText}>AI-powered health monitoring</Text>
      </View>
    </ScrollView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  profileCard: {
    backgroundColor: "#f9f9f9",
    margin: 15,
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    elevation: 3,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#007bff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  avatarText: { fontSize: 24, fontWeight: "bold", color: "#fff" },
  name: { fontSize: 20, fontWeight: "600", color: "#222" },
  email: { fontSize: 14, color: "#555", marginTop: 4 },
  joined: { fontSize: 13, color: "#777", marginTop: 2 },

  section: { margin: 15, padding: 15, backgroundColor: "#f9f9f9", borderRadius: 12, elevation: 2 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 10, color: "#222" },

  statsRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 5 },
  statBox: { flex: 1, alignItems: "center", padding: 10 },
  statValue: { fontSize: 18, fontWeight: "bold", color: "#007bff" },
  statLabel: { fontSize: 14, color: "#555" },

  activityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  activityLabel: { fontSize: 15, color: "#222" },
  activityTime: { fontSize: 13, color: "#777" },
  activityStatus: { fontSize: 13, color: "green", fontWeight: "600" },

  option: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#eee" },
  optionText: { fontSize: 15, color: "#333" },

  logoutButton: {
    backgroundColor: "#d9534f",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 15,
  },
  logoutText: { color: "#fff", fontWeight: "bold", fontSize: 16 },

  footer: { alignItems: "center", padding: 20 },
  footerTitle: { fontSize: 18, fontWeight: "bold", color: "#007bff" },
  footerText: { fontSize: 13, color: "#666", marginTop: 2 },
});




