// adapted from https://github.com/tony-xlh/expo-mrz-scanner

import { WebView } from "react-native-webview";
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { MRZData, parseMRZ } from "./MRZParser";
//

interface MRZScannerProps {
  onScanned?: (data: MRZData) => void;
  onClosed?: () => void;
  setScanning?: (scanning: boolean) => void;
  onError?: (error: string) => void;
  key?: string | number; // allow key to be passed in
}

export default function MRZScanner({
  onScanned,
  onClosed,
  setScanning,
  onError,
  key,
}: MRZScannerProps) {
  const encodedLicense = (): string => {
    return encodeURIComponent(
      "DLS2eyJoYW5kc2hha2VDb2RlIjoiMTA0MDEwMDYyLVRYbFhaV0pRY205cSIsIm1haW5TZXJ2ZXJVUkwiOiJodHRwczovL21kbHMuZHluYW1zb2Z0b25saW5lLmNvbSIsIm9yZ2FuaXphdGlvbklEIjoiMTA0MDEwMDYyIiwic3RhbmRieVNlcnZlclVSTCI6Imh0dHBzOi8vc2Rscy5keW5hbXNvZnRvbmxpbmUuY29tIiwiY2hlY2tDb2RlIjotMjAxMTcxMzMzMn0="
    );
  };

  return (
    <View style={styles.clipContainer} pointerEvents="none">
      <WebView
        key={key}
        style={styles.container}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        onMessage={(event) =>
          handleMRZMessage(event, onScanned, onClosed, onError)
        }
        source={{
          uri: `https://tony-xlh.github.io/Vanilla-JS-MRZ-Scanner-Demos/React-Native-Webview/?startScan=true&license=${encodedLicense()}&ts=${Date.now()}`,
        }}
      />
    </View>
  );
}

function handleMRZMessage(
  event: any,
  onScanned?: (data: MRZData) => void,
  onClosed?: () => void,
  onError?: (error: string) => void
) {
  if (event.nativeEvent.data === "close") {
    if (onClosed) {
      onClosed();
    }
  } else {
    if (event.nativeEvent.data) {
      if (onScanned) {
        try {
          const parsedMRZ: MRZData = parseMRZ(event.nativeEvent.data);
          onScanned(parsedMRZ);
        } catch (error) {
          console.log("Error parsing MRZ data:", error);
          onError?.(error as string);
        }
      }
    }
  }
}

export function MRZErrorModal({
  visible,
  onRetry,
  onSkip,
  onClose,
}: {
  visible: boolean;
  onRetry: () => void;
  onSkip: () => void;
  onClose?: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.headerTitle}>Scan Error</Text>
          <Text style={styles.label}>
            We couldn’t read your passport’s data. Please try again or skip.
          </Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.skipButton]}
              onPress={onSkip}
            >
              <Text style={[styles.buttonText, styles.skipText]}>Skip</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={onRetry}>
              <Text style={styles.buttonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function MRZSuccessModal({
  visible,
  message = "Syncing your info with VisaEase...",
}: {
  visible: boolean;
  message?: string;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.headerTitle}>Success!</Text>
          <Text style={styles.label}>{message}</Text>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: -100, // Ensure it is at the top of its parent
    left: 0, // Ensure it starts from the left of its parent
    right: 0, // Ensure it stretches to the right of its parent
    bottom: -100, // Ensure it stretches to the bottom of its parent
  },
  clipContainer: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 10,
    position: "relative",
    marginTop: 75,
    marginBottom: 75,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(37, 41, 46, 0.85)", // your #25292e with opacity
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#25292e",
    borderRadius: 12,
    padding: 20,
    width: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#fff",
    marginBottom: 15,
  },
  label: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#fff",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 5,
    minWidth: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  skipButton: {
    backgroundColor: "transparent",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000000",
  },
  skipText: {
    color: "#007AFF",
  },
});
