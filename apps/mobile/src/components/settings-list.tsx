import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function SettingsGroup({
  title,
  footer,
  children,
}: {
  title?: string;
  footer?: string;
  children: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.groupWrap}>
      {title ? (
        <Text style={[styles.groupTitle, { color: theme.textSecondary }]}>
          {title.toUpperCase()}
        </Text>
      ) : null}
      <View style={[styles.group, { backgroundColor: theme.backgroundElement }]}>{children}</View>
      {footer ? (
        <Text style={[styles.footer, { color: theme.textSecondary }]}>{footer}</Text>
      ) : null}
    </View>
  );
}

type RowProps = {
  label: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
  destructive?: boolean;
  chevron?: boolean;
  first?: boolean;
};

export function SettingsRow({
  label,
  value,
  onPress,
  right,
  destructive,
  chevron,
  first,
}: RowProps) {
  const theme = useTheme();
  const content = (
    <View
      style={[
        styles.row,
        !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.separator },
      ]}>
      <Text style={[styles.label, { color: destructive ? theme.again : theme.text }]}>{label}</Text>
      <View style={styles.right}>
        {value ? <Text style={[styles.value, { color: theme.textSecondary }]}>{value}</Text> : null}
        {right}
        {chevron ? <Text style={[styles.chevron, { color: theme.textSecondary }]}>›</Text> : null}
      </View>
    </View>
  );

  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      {content}
    </Pressable>
  );
}

export function SettingsSwitchRow({
  label,
  value,
  onValueChange,
  first,
}: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  first?: boolean;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.row,
        !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.separator },
      ]}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ true: theme.good, false: theme.backgroundSelected }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  groupWrap: {
    marginBottom: Spacing.four,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginLeft: Spacing.three,
    marginBottom: Spacing.two,
  },
  group: {
    borderRadius: Radius.card,
    overflow: 'hidden',
  },
  row: {
    minHeight: 48,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    fontSize: 16,
    flexShrink: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  value: {
    fontSize: 16,
  },
  chevron: {
    fontSize: 22,
    lineHeight: 24,
    marginTop: -2,
  },
  footer: {
    fontSize: 12,
    marginTop: Spacing.two,
    marginHorizontal: Spacing.three,
  },
});
