import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
  Share,
  RefreshControl,
} from "react-native";
import axios from "axios";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Icon from "react-native-vector-icons/MaterialIcons";
import Clipboard from "@react-native-clipboard/clipboard"; // ✅ Clipboard package

type RootStackParamList = {
  Chat: { recordingName: string; analysisData: any };
  Analysis: { recordingName: string };
};

type ChatRouteProp = RouteProp<RootStackParamList, "Chat">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Chat">;

type Message = {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: string;
};

const OPENAI_API_KEY = ""; // 🔑 replace with your API key

const QUICK_REPLIES = [
  "Explain heart rate reading",
  "What do the probabilities mean?",
  "Is my status normal?",
  "Next steps for abnormal reading",
];

const ChatScreen: React.FC = () => {
  const route = useRoute<ChatRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { recordingName, analysisData } = route.params;
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: `Hello 👋 I’ve analyzed your recording **"${recordingName}"**.\n\n🩺 Status: ${analysisData.status}\n💓 Heart Rate: ${analysisData.bpm} bpm\n📊 Probabilities: ${JSON.stringify(
        analysisData.probabilities
      )}\n\nYou can ask me anything about this analysis, and I’ll give you accurate insights.`,
      sender: "ai",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const sendMessage = async (msg?: string) => {
    const content = msg || input;
    if (!content.trim()) return;

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const userMessage: Message = {
      id: Date.now().toString(),
      text: content,
      sender: "user",
      timestamp,
    };
    setMessages((prev) => [...prev, userMessage]);
    if (!msg) setInput("");

    try {
      setLoading(true);
      setTyping(true);

      const response = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are a precise medical AI assistant that analyzes heart recordings. 
              Always base your answers only on the analysis data provided and user queries.
              Be clear, safe, and accurate.

              --- Patient Analysis ---
              Status: ${analysisData.status}
              Heart Rate: ${analysisData.bpm}
              Probabilities: ${JSON.stringify(analysisData.probabilities)}

              When answering:
              1. Reference the values directly.
              2. Avoid vague/general health tips unless relevant.
              3. Keep answers concise and medically relevant.`,
            },
            { role: "user", content },
          ],
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${OPENAI_API_KEY}`,
          },
        }
      );

      const aiText = response.data.choices[0].message.content;
      const aiMessage: Message = {
        id: Date.now().toString(),
        text: aiText,
        sender: "ai",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          text: "⚠️ Sorry, I couldn't fetch a response.",
          sender: "ai",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } finally {
      setLoading(false);
      setTyping(false);
    }
  };

  const handleLongPress = (message: Message) => {
    Alert.alert("Message Options", "", [
      { text: "Copy", onPress: () => Clipboard.setString(message.text) },
      { text: "Share", onPress: () => Share.share({ message: message.text }) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [messages, typing]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === "user";
    return (
      <TouchableOpacity onLongPress={() => handleLongPress(item)}>
        <View
          style={[
            styles.messageBubble,
            isUser ? styles.userBubble : styles.aiBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser ? styles.userText : styles.aiText,
            ]}
          >
            {item.text}
          </Text>
          <Text
            style={[styles.timestamp, { color: isUser ? "#fff" : "#000" }]}
          >
            {item.timestamp}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryText}>🩺 Status: {analysisData.status}</Text>
          <Text style={styles.summaryText}>
            💓 Heart Rate: {analysisData.bpm} bpm
          </Text>
        </View>

        {/* Quick Replies */}
        <View style={styles.quickRepliesContainer}>
          {QUICK_REPLIES.map((q) => (
            <TouchableOpacity
              key={q}
              style={styles.quickReplyBtn}
              onPress={() => sendMessage(q)}
            >
              <Text style={styles.quickReplyText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Chat messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.chatContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />

        {/* Typing indicator */}
        {typing && <Text style={styles.typingIndicator}>AI is typing...</Text>}

        {/* Input bar with back button */}
        <View style={styles.inputContainer}>
          <TouchableOpacity
            onPress={() => navigation.navigate("Analysis", { recordingName })}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={24} color="#2E7D32" />
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Type your medical query..."
            placeholderTextColor="#7d7d7dff"
            value={input}
            onChangeText={setInput}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, loading && { opacity: 0.6 }]}
            onPress={() => sendMessage()}
          >
            {loading ? (
              <Icon name="hourglass-empty" size={20} color="#fff" />
            ) : (
              <Icon name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  safeContainer: { flex: 1, backgroundColor: "#F9FAFB" },
  container: { flex: 1 },
  summaryCard: {
    backgroundColor: "#E8F5E9",
    margin: 16,
    padding: 12,
    borderRadius: 10,
  },
  summaryText: { color: "#1B5E20", fontSize: 14, marginBottom: 4 },
  quickRepliesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: 16,
    marginBottom: 10,
  },
  quickReplyBtn: {
    backgroundColor: "#2E7D32",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 6,
  },
  quickReplyText: { color: "#fff", fontSize: 13 },
  chatContainer: { padding: 16, paddingBottom: 120 },
  messageBubble: {
    maxWidth: "80%",
    padding: 14,
    marginVertical: 6,
    borderRadius: 18,
  },
  userBubble: {
    backgroundColor: "#2E7D32",
    alignSelf: "flex-end",
    borderBottomRightRadius: 6,
  },
  aiBubble: {
    backgroundColor: "#E8F5E9",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 6,
  },
  messageText: { fontSize: 15, lineHeight: 20 },
  userText: { color: "#fff" },
  aiText: { color: "#1B5E20" },
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
    alignItems: "flex-end",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  backButton: {
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: "#F1F3F5",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    fontSize: 15,
    color: "#333",
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: "#2E7D32",
    borderRadius: 25,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  typingIndicator: {
    paddingHorizontal: 20,
    color: "#666",
    fontStyle: "italic",
    marginBottom: 5,
  },
  timestamp: { fontSize: 10, marginTop: 4, alignSelf: "flex-end" },
});
