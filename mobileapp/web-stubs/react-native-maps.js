// Web stub for react-native-maps (native-only). Renders a neutral placeholder so
// the web bundle compiles for screenshot-based UI verification. No native impact.
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  map: {
    flex: 1,
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e293b',
  },
  label: { color: '#94a3b8', fontSize: 12, letterSpacing: 1 },
});

const MapView = React.forwardRef(function MapView(props, _ref) {
  return (
    <View style={[styles.map, props.style]}>
      <Text style={styles.label}>MAP</Text>
      {props.children}
    </View>
  );
});

export const Marker = () => null;
export const Callout = ({ children }) => children || null;
export const PROVIDER_GOOGLE = 'google';
export const PROVIDER_DEFAULT = undefined;

export default MapView;
