import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface DailyCardProps {
  date: string;
  dayOfWeek: string;
  summary: string;
  activityCount: number;
  onPress?: () => void;
}

export function DailyCard({ date, dayOfWeek, summary, activityCount, onPress }: DailyCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.cardBackground,
          borderColor: colors.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.date, { color: colors.text }]}>{date}</Text>
          <Text style={[styles.dayOfWeek, { color: colors.textSecondary }]}>{dayOfWeek}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: colors.backgroundSecondary }]}>
          <Text style={[styles.badgeText, { color: colors.text }]}>{activityCount}</Text>
        </View>
      </View>
      <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={2}>
        {summary}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  date: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  dayOfWeek: {
    fontSize: 13,
    fontWeight: '400',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  summary: {
    fontSize: 14,
    lineHeight: 20,
  },
});
