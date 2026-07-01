import { StyleSheet, View, Pressable, Text } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import useAppTheme from '@/app/hooks/useAppTheme';

type Props = {
  label: string;
  theme?: 'primary';
};

export default function Button({ label, theme }: Props) {
  const { colors } = useAppTheme();

  if (theme === 'primary') {
    return (
      <View
        style={[
          styles.buttonContainer,
          { borderWidth: 2, borderColor: colors.primaryLight, borderRadius: 16 },
        ]}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            {
              backgroundColor: pressed ? colors.primaryDark : colors.primary,
              opacity: pressed ? 0.95 : 1,
            },
          ]}
          onPress={() => alert('You pressed a button.')}>
          <FontAwesome
            name="picture-o"
            size={18}
            color={colors.textInverted}
            style={styles.buttonIcon}
          />
          <Text style={[styles.buttonLabel, { color: colors.textInverted }]}>{label}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.buttonContainer}>
      <Pressable
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: pressed ? colors.surfacePressed : colors.surfaceElevated,
            borderWidth: 1,
            borderColor: colors.border,
          },
        ]}
        onPress={() => alert('You pressed a button.')}>
        <Text style={[styles.buttonLabel, { color: colors.text }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    width: 320,
    height: 64,
    marginHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  button: {
    borderRadius: 14,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  buttonIcon: {
    paddingRight: 8,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
