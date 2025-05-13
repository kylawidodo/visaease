// adapted from https://github.com/tony-xlh/expo-mrz-scanner

import { WebView } from "react-native-webview";
import { StyleSheet, View, Text } from "react-native";
import React, { useState, useEffect } from "react";
import { relative } from "expo-file-system/src/next/pathUtilities/path";
//

interface MRZScannerProps {
  onScanned?: (data: string) => void;
  onClosed?: () => void;
  setScanning?: (scanning: boolean) => void;
}

const MRZScanner = ({ onScanned, onClosed, setScanning }: MRZScannerProps) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const encodedLicense = (): string => {
    return encodeURIComponent(
      "DLS2eyJoYW5kc2hha2VDb2RlIjoiMTA0MDEwMDYyLVRYbFhaV0pRY205cSIsIm1haW5TZXJ2ZXJVUkwiOiJodHRwczovL21kbHMuZHluYW1zb2Z0b25saW5lLmNvbSIsIm9yZ2FuaXphdGlvbklEIjoiMTA0MDEwMDYyIiwic3RhbmRieVNlcnZlclVSTCI6Imh0dHBzOi8vc2Rscy5keW5hbXNvZnRvbmxpbmUuY29tIiwiY2hlY2tDb2RlIjotMjAxMTcxMzMzMn0="
    );
  };

  // useEffect(() => {
  //   (async () => {
  //     const { status } = await Camera.requestCameraPermissionsAsync();
  //     setHasPermission(status === "granted");
  //   })();
  // }, []);

  // if (hasPermission === null) {
  //   return <View />;
  // }
  // if (hasPermission === false) {
  //   return <Text>No access to camera</Text>;
  // }

  return (
    <View style={styles.clipContainer} pointerEvents="none">
      <WebView
        style={styles.container}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        onMessage={(event) => {
          //console.log(event);
          if (event.nativeEvent.data === "close") {
            if (onClosed) {
              onClosed();
            }
          } else {
            if (event.nativeEvent.data) {
              if (onScanned) {
                onScanned(event.nativeEvent.data);
              }
            }
          }
        }}
        source={{
          uri: `https://tony-xlh.github.io/Vanilla-JS-MRZ-Scanner-Demos/React-Native-Webview/?startScan=true&license=${encodedLicense()}`,
        }}
      />
    </View>
  );
};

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
});

export default MRZScanner;
