import { StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const recent = [
  { text: '水をください', count: 2 },
  { text: 'gw gpp kok', count: 3 },
];

export default function MineScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ThemedText type="title">Mine</ThemedText>
        <ThemedText themeColor="textSecondary">Paste anything – a tweet, subtitle, article.</ThemedText>

        <TextInput
          placeholder="Paste text…"
          placeholderTextColor={theme.textSecondary}
          multiline
          style={[
            styles.input,
            { backgroundColor: theme.backgroundElement, color: theme.text },
          ]}
        />

        <View style={[styles.button, { backgroundColor: theme.backgroundSelected }]}>
          <ThemedText themeColor="textSecondary" type="smallBold">
            Tokenize (M3)
          </ThemedText>
        </View>

        <ThemedText type="smallBold" themeColor="textSecondary" style={styles.eyebrow}>
          RECENT
        </ThemedText>
        <ThemedView type="backgroundElement" style={styles.list}>
          {recent.map((item, i) => (
            <View
              key={item.text}
              style={[
                styles.row,
                i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.separator },
              ]}>
              <ThemedText style={styles.rowText}>{item.text}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.count} cards
              </ThemedText>
            </View>
          ))}
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: BottomTabInset,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  input: {
    minHeight: 120,
    borderRadius: Radius.card,
    padding: Spacing.three,
    fontSize: 16,
    textAlignVertical: 'top',
    marginTop: Spacing.two,
  },
  button: {
    borderRadius: Radius.button,
    paddingVertical: 12,
    alignItems: 'center',
  },
  eyebrow: { marginTop: Spacing.three, letterSpacing: 0.8 },
  list: { borderRadius: Radius.card, paddingHorizontal: Spacing.three },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  rowText: { fontSize: 16 },
});
