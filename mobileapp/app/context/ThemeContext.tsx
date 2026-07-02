import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme, Animated, Easing, StyleSheet, View } from 'react-native';
import { lightTheme, darkTheme } from '../theme/theme';

type ThemeType = 'light' | 'dark';

const backgroundFor = (t: ThemeType) =>
  t === 'dark' ? darkTheme.background : lightTheme.background;

interface ThemeContextType {
  theme: ThemeType;
  isDarkMode: boolean;
  toggleTheme: () => void;
  setTheme: (theme: ThemeType) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState<ThemeType>('dark');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      const initial = (savedTheme as ThemeType) || systemColorScheme || 'dark';
      // Hydration is not a user-initiated flip: pre-sync the cross-fade's
      // "previous theme" ref so the effect below treats this as a no-op and
      // does NOT play the wash overlay on first load (avoids a startup flash).
      prevTheme.current = initial;
      setTheme(initial);
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    AsyncStorage.setItem('theme', newTheme);
  };

  const value = {
    theme,
    isDarkMode: theme === 'dark',
    toggleTheme,
    setTheme: (newTheme: ThemeType) => {
      setTheme(newTheme);
      AsyncStorage.setItem('theme', newTheme);
    },
  };

  // Subtle cross-fade overlay: when the theme flips, the previous theme's
  // background briefly tints the (already re-themed) content and fades out,
  // softening the switch without remounting children or causing a flicker.
  const fade = useRef(new Animated.Value(0)).current;
  const prevTheme = useRef<ThemeType>(theme);
  const firstRun = useRef(true);
  const [fadeColor, setFadeColor] = useState<string>(backgroundFor(theme));

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      prevTheme.current = theme;
      return;
    }
    if (prevTheme.current === theme) return;
    setFadeColor(backgroundFor(prevTheme.current));
    prevTheme.current = theme;
    fade.setValue(1);
    Animated.timing(fade, {
      toValue: 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [theme, fade]);

  const overlayOpacity = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.85],
  });

  return (
    <ThemeContext.Provider value={value}>
      <View style={styles.root}>
        {children}
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: fadeColor, opacity: overlayOpacity },
          ]}
        />
      </View>
    </ThemeContext.Provider>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeProvider; 