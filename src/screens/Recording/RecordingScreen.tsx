// // RecordingScreen.tsx
// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   ActivityIndicator,
//   Pressable,
// } from "react-native";
// import Icon from "react-native-vector-icons/MaterialIcons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { useNavigation } from "@react-navigation/native";
// import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// // ✅ Navigation types
// type AnalysisStackParamList = {
//   Analysis: { recordingName: string };
//   Chat: undefined;
// };

// type NavigationProp = NativeStackNavigationProp<
//   AnalysisStackParamList,
//   "Analysis"
// >;

// interface Recording {
//   _id: string;
//   patientName: string;
//   meta: {
//     title: string;
//     size: number;
//     uri: string;
//     type: "analyzed" | "not-analyzed";
//     duration: string;
//   };
//   createdAt: string;
// }

// // ✅ API URLs
// const HOSTED_URL = "https://airpulse-backend-wsse.onrender.com/api";
// const LOCAL_URL = "http://10.0.2.2:5000/api";

// // mutable variable that can be reassigned after checking
// let API_URL = HOSTED_URL;

// // ✅ Helper to decide backend (hosted vs local)
// const checkHostedBackend = async () => {
//   try {
//     const res = await fetch(`${HOSTED_URL}/health`);
//     if (res.ok) {
//       API_URL = HOSTED_URL;
//     } else {
//       API_URL = LOCAL_URL;
//     }
//   } catch (err) {
//     console.log("⚠️ Hosted backend not reachable, switching to localhost");
//     API_URL = LOCAL_URL;
//   }
// };

// const RecordingScreen = () => {
//   const navigation = useNavigation<NavigationProp>();
//   const [recordings, setRecordings] = useState<Recording[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [uploading, setUploading] = useState(false);
//   const [playingId, setPlayingId] = useState<string | null>(null);

//   // 🔹 Fetch recordings
//   const fetchRecordings = async () => {
//     try {
//       const token = await AsyncStorage.getItem("token");
//       const res = await fetch(`${API_URL}/recordings`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       const data = await res.json();
//       setRecordings(data);
//     } catch (err) {
//       console.error("Error fetching recordings:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     const init = async () => {
//       await checkHostedBackend(); // decide URL
//       fetchRecordings(); // then load data
//     };
//     init();
//   }, []);

//   // 🔹 Upload all recordings from server/uploads → MongoDB
//   const handleUploadAll = async () => {
//     setUploading(true);
//     try {
//       const token = await AsyncStorage.getItem("token");
//       const res = await fetch(`${API_URL}/recordings/uploadAll`, {
//         method: "POST",
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       await res.json();
//       fetchRecordings();
//     } catch (err) {
//       console.error("Upload error:", err);
//     } finally {
//       setUploading(false);
//     }
//   };

//   // 🔹 Navigate to analysis screen
//   const handleNavigate = (item: Recording) => {
//     navigation.navigate("Analysis", { recordingName: item.meta.title });
//   };

//   // 🔹 Play/Pause (mock toggle)
//   const handlePlayPause = (id: string) => {
//     setPlayingId((prev) => (prev === id ? null : id));
//   };

//   // 🔹 Delete recording
//   const handleDelete = async (id: string) => {
//     try {
//       const token = await AsyncStorage.getItem("token");
//       const res = await fetch(`${API_URL}/recordings/${id}`, {
//         method: "DELETE",
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       if (res.ok) {
//         setRecordings((prev) => prev.filter((rec) => rec._id !== id));
//       } else {
//         console.error("Failed to delete:", await res.text());
//       }
//     } catch (err) {
//       console.error("Error deleting recording:", err);
//     }
//   };

//   // 🔹 Calculate summary stats
//   const totalDuration = recordings.reduce((acc, rec) => {
//     const secs = parseInt(rec.meta.duration?.replace("s", "")) || 0;
//     return acc + secs;
//   }, 0);

//   const analyzedCount = recordings.filter(
//     (rec) => rec.meta.type === "analyzed"
//   ).length;

//   if (loading) {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="#4CAF50" />
//         <Text>Loading recordings...</Text>
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {/* 🔹 Summary Section */}
//       <View style={styles.summaryRow}>
//         <View style={styles.summaryBox}>
//           <Text style={styles.summaryValue}>{recordings.length}</Text>
//           <Text style={styles.summaryLabel}>Total{"\n"}Recordings</Text>
//         </View>
//         <View style={styles.summaryBox}>
//           <Text style={styles.summaryValue}>{analyzedCount}</Text>
//           <Text style={styles.summaryLabel}>Analyzed</Text>
//         </View>
//         <View style={styles.summaryBox}>
//           <Text style={styles.summaryValue}>{totalDuration}s</Text>
//           <Text style={styles.summaryLabel}>Total{"\n"}Duration</Text>
//         </View>
//       </View>

//       {/* 🔹 Upload Button */}
//       <TouchableOpacity
//         style={styles.uploadButton}
//         onPress={handleUploadAll}
//         disabled={uploading}
//       >
//         {uploading ? (
//           <ActivityIndicator color="#fff" />
//         ) : (
//           <Text style={styles.uploadText}>⬆ Upload All</Text>
//         )}
//       </TouchableOpacity>

//       {/* 🔹 Recordings List */}
//       {recordings.length === 0 ? (
//         <View style={styles.center}>
//           <Icon name="library-music" size={60} color="#bbb" />
//           <Text style={styles.empty}>No recordings found.</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={recordings}
//           keyExtractor={(item) => item._id}
//           renderItem={({ item }) => (
//             <View style={styles.card}>
//               {/* Header row with icon + title */}
//               <View style={styles.headerRow}>
//                 <View style={styles.titleRow}>
//                   <Icon
//                     name="graphic-eq"
//                     size={18}
//                     color="#1890FF"
//                     style={{ marginRight: 6 }}
//                   />
//                   <Text style={styles.titleText}>{item.meta.title}</Text>
//                 </View>
//                 <View
//                   style={[
//                     styles.badge,
//                     {
//                       backgroundColor:
//                         item.meta.type === "analyzed" ? "#E6F7FF" : "#F5F5F5",
//                     },
//                   ]}
//                 >
//                   <Text
//                     style={[
//                       styles.badgeText,
//                       {
//                         color:
//                           item.meta.type === "analyzed" ? "#1890FF" : "#888",
//                       },
//                     ]}
//                   >
//                     {item.meta.type === "analyzed"
//                       ? "Analyzed"
//                       : "Not Analyzed"}
//                   </Text>
//                 </View>
//               </View>

//               {/* Info row */}
//               <Text style={styles.subInfo}>
//                 {item.meta.duration || "0s"} •{" "}
//                 {new Date(item.createdAt).toISOString().slice(0, 10)} •{" "}
//                 {(item.meta.size / (1024 * 1024)).toFixed(1)} MB
//               </Text>

//               {/* Actions row */}
//               <View style={styles.actionRow}>
//                 <Pressable
//                   onPress={() => handlePlayPause(item._id)}
//                   style={styles.actionBtn}
//                 >
//                   <Icon
//                     name={playingId === item._id ? "pause" : "play-arrow"}
//                     size={20}
//                     color="#333"
//                   />
//                   <Text style={styles.actionText}>Play</Text>
//                 </Pressable>

//                 <Pressable style={styles.actionBtn}>
//                   <Icon name="share" size={18} color="#333" />
//                   <Text style={styles.actionText}>Share</Text>
//                 </Pressable>

//                 <Pressable
//                   onPress={() => handleDelete(item._id)}
//                   style={styles.actionBtn}
//                 >
//                   <Icon name="delete-outline" size={18} color="#e74c3c" />
//                   <Text style={[styles.actionText, { color: "#e74c3c" }]}>
//                     Delete
//                   </Text>
//                 </Pressable>

//                 <Pressable
//                   onPress={() => handleNavigate(item)}
//                   style={styles.primaryBtn}
//                 >
//                   <Text style={styles.primaryBtnText}>
//                     {item.meta.type === "analyzed"
//                       ? "View Analysis"
//                       : "Analyze"}
//                   </Text>
//                 </Pressable>
//               </View>
//             </View>
//           )}
//         />
//       )}
//     </View>
//   );
// };

// export default RecordingScreen;

// const styles = StyleSheet.create({
//   container: { flex: 1, padding: 16, backgroundColor: "#fff" },

//   // Summary
//   summaryRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     marginBottom: 20,
//     paddingVertical: 10,
//     backgroundColor: "#fafafa",
//     borderRadius: 12,
//   },
//   summaryBox: { alignItems: "center", flex: 1 },
//   summaryValue: { fontSize: 20, fontWeight: "bold", color: "#333" },
//   summaryLabel: { fontSize: 12, textAlign: "center", color: "#666" },

//   uploadButton: {
//     backgroundColor: "#4CAF50",
//     paddingVertical: 12,
//     borderRadius: 10,
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   uploadText: { color: "#fff", fontWeight: "bold", fontSize: 16 },

//   // Card
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 16,
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 5,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 2,
//   },
//   headerRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 6,
//   },
//   titleRow: { flexDirection: "row", alignItems: "center" },
//   titleText: { fontSize: 16, fontWeight: "600", color: "#222" },
//   badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
//   badgeText: { fontSize: 12, fontWeight: "600" },
//   subInfo: { fontSize: 13, color: "#666", marginBottom: 10 },

//   actionRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginTop: 4,
//   },
//   actionBtn: { flexDirection: "row", alignItems: "center", marginRight: 12 },
//   actionText: { marginLeft: 4, fontSize: 13, color: "#333" },
//   primaryBtn: {
//     backgroundColor: "#1890FF",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//   },
//   primaryBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },

//   // Empty state
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },
//   empty: { textAlign: "center", color: "#888", marginTop: 10, fontSize: 16 },
// });





import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

// ✅ Navigation types
type RootStackParamList = {
  Analysis: { recordingName: string; analysisData?: any };
  Chat: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Analysis">;

// ✅ Recording interface
interface Recording {
  _id: string;
  patientName: string;
  meta: {
    title: string;
    size: number;
    uri: string;
    type: "analyzed" | "not-analyzed";
    duration: string;
  };
  createdAt: string;
}

// ✅ API URLs
const HOSTED_URL = "https://airpulse-backend-wsse.onrender.com/api";
const LOCAL_URL = "http://10.0.2.2:5000/api";
let API_URL = HOSTED_URL;

// ✅ Check if hosted backend is reachable
const checkHostedBackend = async () => {
  try {
    const res = await fetch(`${HOSTED_URL}/health`);
    API_URL = res.ok ? HOSTED_URL : LOCAL_URL;
  } catch {
    console.log("⚠️ Hosted backend not reachable, using localhost");
    API_URL = LOCAL_URL;
  }
};

const RecordingScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);

  // 🔹 Fetch recordings from backend
  const fetchRecordings = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch(`${API_URL}/recordings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Failed: ${res.status}`);
      const data = await res.json();
      setRecordings(data || []);
    } catch (err) {
      console.error("❌ Error fetching recordings:", err);
      Alert.alert("Error", "Failed to fetch recordings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      await checkHostedBackend();
      await fetchRecordings();
    };
    init();
  }, []);

  // 🔹 Upload all local recordings
  const handleUploadAll = async () => {
    setUploading(true);
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch(`${API_URL}/recordings/uploadAll`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Upload failed");
      await fetchRecordings();
    } catch (err) {
      console.error("❌ Upload error:", err);
      Alert.alert("Error", "Upload failed. Please check your connection.");
    } finally {
      setUploading(false);
    }
  };

  // 🔹 Analyze selected recording
  const handleAnalyze = async (item: Recording) => {
    try {
      setAnalyzingId(item._id);
      const res = await fetch(`${API_URL}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: item.meta.title }),
      });

      const text = await res.text();
      console.log("🔥 Raw backend response:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (err: any) {
        console.error("❌ JSON parse error:", err.message);
        Alert.alert("Error", "Invalid JSON received from backend.");
        return;
      }

      if (!data.success) {
        console.error("❌ Backend returned error:", data.error);
        Alert.alert("Error", data.error || "Analysis failed.");
        return;
      }

      console.log("✅ Analysis JSON:", data.analysis);
      navigation.navigate("Analysis", {
        recordingName: item.meta.title,
        analysisData: data.analysis,
      });
    } catch (err) {
      console.error("❌ Analysis request failed:", err);
      Alert.alert("Error", "Failed to analyze recording. Please try again.");
    } finally {
      setAnalyzingId(null);
    }
  };

  // 🔹 Navigate to saved analysis (already analyzed)
  const handleNavigate = (item: Recording) => {
    navigation.navigate("Analysis", { recordingName: item.meta.title });
  };

  // 🔹 Play/pause toggle (mock)
  const handlePlayPause = (id: string) => {
    setPlayingId((prev) => (prev === id ? null : id));
  };

  // 🔹 Delete recording
  const handleDelete = async (id: string) => {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch(`${API_URL}/recordings/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Delete failed");
      setRecordings((prev) => prev.filter((rec) => rec._id !== id));
    } catch (err) {
      console.error("❌ Delete error:", err);
      Alert.alert("Error", "Failed to delete recording.");
    }
  };

  // 🔹 Summary
  const totalDuration = recordings.reduce((acc, rec) => {
    const secs = parseInt(rec.meta.duration?.replace("s", "")) || 0;
    return acc + secs;
  }, 0);

  const analyzedCount = recordings.filter(
    (rec) => rec.meta.type === "analyzed"
  ).length;

  // 🔹 Loading screen
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={{ marginTop: 10, color: "#555" }}>Loading recordings...</Text>
      </View>
    );
  }

  // 🔹 Main render
  return (
    <View style={styles.container}>
      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryValue}>{recordings.length}</Text>
          <Text style={styles.summaryLabel}>Total{"\n"}Recordings</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryValue}>{analyzedCount}</Text>
          <Text style={styles.summaryLabel}>Analyzed</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryValue}>{totalDuration}s</Text>
          <Text style={styles.summaryLabel}>Total{"\n"}Duration</Text>
        </View>
      </View>

      {/* Upload Button */}
      <TouchableOpacity
        style={styles.uploadButton}
        onPress={handleUploadAll}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.uploadText}>⬆ Upload All</Text>
        )}
      </TouchableOpacity>

      {/* Recordings List */}
      {recordings.length === 0 ? (
        <View style={styles.center}>
          <Icon name="library-music" size={60} color="#bbb" />
          <Text style={styles.empty}>No recordings found.</Text>
        </View>
      ) : (
        <FlatList
          data={recordings}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {/* Header */}
              <View style={styles.headerRow}>
                <View style={styles.titleRow}>
                  <Icon
                    name="graphic-eq"
                    size={18}
                    color="#1890FF"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.titleText}>{item.meta.title}</Text>
                </View>
                <View
                  style={[
                    styles.badge,
                    {
                      backgroundColor:
                        item.meta.type === "analyzed" ? "#E6F7FF" : "#F5F5F5",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      {
                        color:
                          item.meta.type === "analyzed" ? "#1890FF" : "#888",
                      },
                    ]}
                  >
                    {item.meta.type === "analyzed"
                      ? "Analyzed"
                      : "Not Analyzed"}
                  </Text>
                </View>
              </View>

              {/* Info */}
              <Text style={styles.subInfo}>
                {item.meta.duration || "0s"} •{" "}
                {new Date(item.createdAt).toISOString().slice(0, 10)} •{" "}
                {(item.meta.size / (1024 * 1024)).toFixed(1)} MB
              </Text>

              {/* Actions */}
              <View style={styles.actionRow}>
                <Pressable
                  onPress={() => handlePlayPause(item._id)}
                  style={styles.actionBtn}
                >
                  <Icon
                    name={playingId === item._id ? "pause" : "play-arrow"}
                    size={20}
                    color="#333"
                  />
                  <Text style={styles.actionText}>
                    {playingId === item._id ? "Pause" : "Play"}
                  </Text>
                </Pressable>

                <Pressable style={styles.actionBtn}>
                  <Icon name="share" size={18} color="#333" />
                  <Text style={styles.actionText}>Share</Text>
                </Pressable>

                <Pressable
                  onPress={() => handleDelete(item._id)}
                  style={styles.actionBtn}
                >
                  <Icon name="delete-outline" size={18} color="#e74c3c" />
                  <Text style={[styles.actionText, { color: "#e74c3c" }]}>
                    Delete
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    item.meta.type === "analyzed"
                      ? handleNavigate(item)
                      : handleAnalyze(item)
                  }
                  style={styles.primaryBtn}
                >
                  {analyzingId === item._id ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.primaryBtnText}>
                      {item.meta.type === "analyzed"
                        ? "View Analysis"
                        : "Analyze"}
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
};

export default RecordingScreen;

// ✅ Styles
const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
    paddingVertical: 10,
    backgroundColor: "#fafafa",
    borderRadius: 12,
  },
  summaryBox: { alignItems: "center", flex: 1 },
  summaryValue: { fontSize: 20, fontWeight: "bold", color: "#333" },
  summaryLabel: { fontSize: 12, textAlign: "center", color: "#666" },
  uploadButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 16,
  },
  uploadText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  titleRow: { flexDirection: "row", alignItems: "center" },
  titleText: { fontSize: 16, fontWeight: "600", color: "#222" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: "600" },
  subInfo: { fontSize: 13, color: "#666", marginBottom: 10 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  actionBtn: { flexDirection: "row", alignItems: "center", marginRight: 12 },
  actionText: { marginLeft: 4, fontSize: 13, color: "#333" },
  primaryBtn: {
    backgroundColor: "#1890FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  primaryBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  empty: { textAlign: "center", color: "#888", marginTop: 10, fontSize: 16 },
});
