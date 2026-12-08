import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { COLORS, FONTS } from '../constants/theme';

/** @param {import('react-native').TextProps & { bold?: boolean }} props */
export function Yazi({ children, bold, style, ...props }) {
  return (
    <Text
      {...props}
      style={[
        styles.yazi,
        bold && { fontFamily: FONTS.bold },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/** @param {Pick<import('react-native').TextProps, 'children' | 'style'>} props */
export function Baslik({ children, style }) {
  return (
    <Text style={[styles.baslik, style]}>
      {children}
    </Text>
  );
}

export function Buton({
  baslik,
  onPress,
  renk = COLORS.secondary,
  metinRengi = COLORS.white,
  disabled = false,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.buton,
        { backgroundColor: renk },
        { opacity: disabled ? 0.5 : pressed ? 0.8 : 1 },
      ]}
    >
      <Yazi bold style={{ color: metinRengi }}>
        {baslik}
      </Yazi>
    </Pressable>
  );
}

/** @param {import('react-native').TextInputProps & { etiket?: string }} props */
export function Alan({ etiket, style, ...props }) {
  return (
    <View style={{ gap: 5 }}>
      {etiket && <Yazi bold>{etiket}</Yazi>}

      <TextInput
        accessibilityLabel={etiket}
        placeholderTextColor={COLORS.muted}
        {...props}
        style={[styles.input, style]}
      />
    </View>
  );
}

/** @param {Pick<import('react-native').ViewProps, 'children' | 'style'>} props */
export function Kart({ children, style }) {
  return (
    <View style={[styles.kart, style]}>
      {children}
    </View>
  );
}

/** @param {Pick<import('react-native').ViewProps, 'children' | 'style'>} props */
export function Sayfa({ children, style }) {
  return (
    <ScrollView
      style={styles.sayfa}
      contentContainerStyle={[styles.icerik, style]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function Yukleniyor() {
  return (
    <View style={styles.orta}>
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  yazi: {
    fontFamily: FONTS.regular,
    color: COLORS.text,
    fontSize: 15,
  },
  baslik: {
    fontFamily: FONTS.title,
    fontSize: 38,
    color: COLORS.primary,
  },
  buton: {
    minHeight: 48,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    minHeight: 48,
    padding: 13,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    fontFamily: FONTS.regular,
    color: COLORS.text,
    fontSize: 16,
  },
  kart: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 17,
    gap: 10,
    elevation: 2,
    shadowColor: COLORS.text,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  sayfa: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  icerik: {
    padding: 18,
    paddingBottom: 35,
    gap: 14,
  },
  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});
