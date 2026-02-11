import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface HeartRateCardProps {
  bpm: number;
  type: 'resting' | 'active' | 'exercise';
  timestamp: string;
  onPress?: () => void;
}

export function HeartRateCard({ bpm, type, timestamp, onPress }: HeartRateCardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const getHeartRateStatus = () => {
    if (type === 'resting') {
      if (bpm < 60) return { status: 'Low', color: '#2196F3' };
      if (bpm <= 100) return { status: 'Normal', color: '#4CAF50' };
      return { status: 'High', color: '#F44336' };
    }
    return { status: type === 'exercise' ? 'Exercise' : 'Active', color: '#FF9800' };
  };

  const { status, color } = getHeartRateStatus();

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
        <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
          <IconSymbol name="heart.fill" size={24} color={color} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]}>Heart Rate</Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>{timestamp}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.bpmContainer}>
          <Text style={[styles.bpm, { color }]}>{bpm}</Text>
          <Text style={[styles.bpmLabel, { color: colors.textSecondary }]}>BPM</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: color }]}>
          <Text style={styles.statusText}>{status}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  timestamp: {
    fontSize: 13,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bpmContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  bpm: {
    fontSize: 36,
    fontWeight: '700',
    marginRight: 8,
  },
  bpmLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
