import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/MaterialIcons";
import { Device } from "react-native-ble-plx";

interface Props {
  devices: Device[];
  isScanning: boolean;
  isConnecting: boolean;
  connectedDevice: Device | null;
  startScan: () => void;
  connectToDevice: (device: Device) => void;
  goBack: () => void;
}

const BluetoothConnect: React.FC<Props> = ({
  devices,
  isScanning,
  isConnecting,
  connectedDevice,
  startScan,
  connectToDevice,
  goBack,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Available Devices</Text>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={startScan}
        disabled={isScanning}
      >
        {isScanning ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Icon name="search" size={20} color="#fff" />
            <Text style={styles.primaryText}>Scan Devices</Text>
          </>
        )}
      </TouchableOpacity>

      <ScrollView style={{ marginTop: 20 }}>
        {devices.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.deviceItem}
            onPress={() => connectToDevice(item)}
          >
            <Icon name="watch" size={22} color="#4CAF50" />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.deviceName}>{item.name}</Text>
              <Text style={styles.deviceId}>{item.id}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {isConnecting && (
        <ActivityIndicator size="large" color="#4CAF50" style={{ marginTop: 10 }} />
      )}

      {connectedDevice && (
        <View style={styles.connectedBox}>
          <Icon name="bluetooth-connected" size={18} color="#2E7D32" />
          <Text style={styles.connectedText}>
            Connected to {connectedDevice.name}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.secondaryButton, { marginTop: 20 }]}
        onPress={goBack}
      >
        <Text style={styles.secondaryText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default BluetoothConnect;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F9FAFB" },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginVertical: 16,
    color: "#111827",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    borderRadius: 25,
  },
  primaryText: { color: "#fff", fontWeight: "bold", fontSize: 16, marginLeft: 6 },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    backgroundColor: "#E5E7EB",
    borderRadius: 25,
  },
  secondaryText: { color: "#111827", fontSize: 15, fontWeight: "600" },
  deviceItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
  },
  deviceName: { fontSize: 16, fontWeight: "600", color: "#111827" },
  deviceId: { fontSize: 12, color: "#6B7280" },
  connectedBox: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    padding: 12,
    backgroundColor: "#ECFDF5",
    borderRadius: 12,
  },
  connectedText: { color: "#065F46", fontWeight: "600", marginLeft: 6 },
});
