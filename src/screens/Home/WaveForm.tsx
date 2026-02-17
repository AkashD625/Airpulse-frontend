import React from "react";
import { View, Animated, StyleSheet } from "react-native";

interface Props {
  bars: Animated.Value[];
}

const WaveForm: React.FC<Props> = ({ bars }) => {
  return (
    <View style={styles.waveformBox}>
      {bars.map((bar, index) => (
        <Animated.View key={index} style={[styles.bar, { height: bar }]} />
      ))}
    </View>
  );
};

export default WaveForm;

const styles = StyleSheet.create({
  waveformBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    height: 80,
    marginBottom: 20,
  },
  bar: {
    width: 10,
    backgroundColor: "#4CAF50",
    marginHorizontal: 6,
    borderRadius: 4,
  },
});
