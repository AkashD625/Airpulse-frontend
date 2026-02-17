import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image,
  Animated,
} from "react-native";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import LinearGradient from "react-native-linear-gradient";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

type RootStackParamList = {
  Recordings: undefined;
  Analysis: { recordingName: string; analysisData?: AnalysisData };
  Chat: { recordingName: string; analysisData: AnalysisData };
};

interface AnalysisData {
  bpm: number;
  status: string;
  probabilities: {
    normal: number;
    murmur: number;
    arrhythmia: number;
  };
}

type AnalysisRouteProp = RouteProp<RootStackParamList, "Analysis">;
type AnalysisScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "Analysis"
>;

type Props = { route: AnalysisRouteProp };

const SCREEN_WIDTH = Dimensions.get("window").width - 60;
const AUDIO_DURATION = 5000; // ms
const API_URL = "http://10.0.2.2:5000/api";

const AnalysisScreen: React.FC<Props> = ({ route }) => {
  const navigation = useNavigation<AnalysisScreenNavigationProp>();
  const { recordingName, analysisData } = route.params;

  const [loading, setLoading] = useState(!analysisData);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(analysisData ?? null);
  const [spectrogramUrl, setSpectrogramUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const progress = useRef(new Animated.Value(0)).current;

  // Fetch analysis + spectrogram from backend
  useEffect(() => {
    const fetchSpectrogram = async () => {
      try {
        const resp = await fetch(`${API_URL}/spectrogram`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: recordingName }),
        });

        if (!resp.ok) throw new Error(`Server Error: ${resp.status}`);
        const data = await resp.json();

        if (data.success && data.imageUrl) {
          setSpectrogramUrl(`${API_URL}${data.imageUrl}`);
        }
      } catch (err) {
        console.error("Spectrogram error:", err);
      }
    };

    const analyzeRecording = async () => {
      if (analysisData) {
        fetchSpectrogram();
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${API_URL}/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: recordingName }),
        });

        if (!response.ok) throw new Error(`Server Error: ${response.status}`);
        const data = await response.json();

        if (data.success && data.analysis) {
          setAnalysis(data.analysis);
          fetchSpectrogram();
        } else throw new Error("Invalid response from server");
      } catch (err) {
        console.error("Analysis error:", err);
        setError("Failed to analyze recording. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    analyzeRecording();
  }, [recordingName]);

  // Animate playback line
  useEffect(() => {
    if (isPlaying) {
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: SCREEN_WIDTH,
        duration: AUDIO_DURATION,
        useNativeDriver: false,
      }).start(({ finished }) => finished && setIsPlaying(false));
    } else {
      progress.stopAnimation();
    }
  }, [isPlaying]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Analyzing {recordingName}...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!analysis) return null;

  const renderProbabilityBar = (label: string, value: number, color: string) => (
    <View style={styles.probBarContainer} key={label}>
      <Text style={styles.probLabel}>{label}</Text>
      <View style={styles.probBarBackground}>
        <View
          style={[
            styles.probBarFill,
            { width: `${Math.min(Math.max(value, 0), 1) * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={styles.probValue}>{Math.round(value * 100)}%</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.title}>AI Analysis</Text>
      <Text style={styles.subtitle}>Recording: {recordingName}</Text>

      <LinearGradient
        colors={["#a8e6cf", "#dcedc1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.metricCard}
      >
        <Icon name="heart-pulse" size={40} color="#e53935" />
        <Text style={styles.metricTitle}>Heart Rate</Text>
        <Text style={styles.metricValue}>{analysis.bpm} bpm</Text>
        <Text style={styles.metricSubtitle}>
          {analysis.bpm >= 100 ? "High" : analysis.bpm <= 60 ? "Low" : "Normal"}
        </Text>
      </LinearGradient>

      <View style={styles.ecgCard}>
        <Text style={styles.metricTitle}>Spectrogram</Text>
        <View style={{ position: "relative" }}>
          {spectrogramUrl ? (
            <Image
              source={{ uri: spectrogramUrl }}
              style={styles.spectrogramImage}
              resizeMode="contain"
            />
          ) : (
            <ActivityIndicator size="small" color="#4CAF50" style={{ marginVertical: 40 }} />
          )}
          <Animated.View style={[styles.progressLine, { left: progress }]} />
        </View>
        <TouchableOpacity
          style={styles.playButton}
          onPress={() => setIsPlaying((prev) => !prev)}
        >
          <Text style={styles.playButtonText}>
            {isPlaying ? "⏸ Stop" : "▶ Play"}
          </Text>
        </TouchableOpacity>
      </View>

      <LinearGradient
        colors={
          analysis.status.toLowerCase().includes("normal")
            ? ["#81d4fa", "#b3e5fc"]
            : ["#ef9a9a", "#ffcdd2"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.metricCard}
      >
        <Text style={styles.metricTitle}>AI Status</Text>
        <Text style={styles.metricValue}>{analysis.status}</Text>
      </LinearGradient>

      <View style={styles.probabilitiesCard}>
        <Text style={styles.metricTitle}>Condition Probabilities</Text>
        {renderProbabilityBar("Normal", analysis.probabilities.normal, "#66bb6a")}
        {renderProbabilityBar("Murmur", analysis.probabilities.murmur, "#ffa726")}
        {renderProbabilityBar("Arrhythmia", analysis.probabilities.arrhythmia, "#ef5350")}
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.navigate("Recordings")}
      >
        <Text style={styles.backText}>⬅ Back to Recordings</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.chatButton}
        onPress={() =>
          navigation.navigate("Chat", { recordingName, analysisData: analysis })
        }
      >
        <Text style={styles.chatText}>💬 Chat with AI</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

export default AnalysisScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f2f7f6" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 10, fontSize: 16, color: "#666" },
  errorText: { color: "red", fontSize: 16, textAlign: "center" },
  title: { fontSize: 28, fontWeight: "700", margin: 20, color: "#333" },
  subtitle: { fontSize: 16, marginBottom: 20, marginHorizontal: 20, color: "#666" },
  metricCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  metricTitle: { fontSize: 16, fontWeight: "600", color: "#333", marginTop: 8 },
  metricValue: { fontSize: 32, fontWeight: "700", color: "#333", marginTop: 6 },
  metricSubtitle: { fontSize: 14, fontWeight: "500", color: "#555", marginTop: 4 },
  ecgCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    alignItems: "center",
  },
  spectrogramImage: { width: SCREEN_WIDTH, height: 180, borderRadius: 12, marginTop: 12 },
  progressLine: { position: "absolute", top: 12, bottom: 12, width: 2, backgroundColor: "red" },
  playButton: { marginTop: 10, backgroundColor: "#4CAF50", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  playButtonText: { color: "#fff", fontWeight: "700" },
  probabilitiesCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  probBarContainer: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  probLabel: { flex: 1, fontSize: 14, color: "#333", fontWeight: "600" },
  probBarBackground: { flex: 4, height: 14, backgroundColor: "#eee", borderRadius: 10, marginHorizontal: 8 },
  probBarFill: { height: 14, borderRadius: 10 },
  probValue: { width: 40, fontSize: 12, fontWeight: "600", color: "#333" },
  backButton: { backgroundColor: "#ddd", marginHorizontal: 20, padding: 16, borderRadius: 16, alignItems: "center", marginTop: 12 },
  backText: { fontSize: 16, fontWeight: "600", color: "#333" },
  chatButton: { backgroundColor: "#4CAF50", marginHorizontal: 20, padding: 16, borderRadius: 16, alignItems: "center", marginTop: 12 },
  chatText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});


