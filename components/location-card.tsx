import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface LocationCardProps {
  address?: string;
  activity?: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  onPress?: () => void;
}

export function LocationCard({
  address,
  activity,
  timestamp,
  latitude,
  longitude,
  onPress,
}: LocationCardProps) {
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
        <View style={[styles.iconContainer, { backgroundColor: colors.tint + '20' }]}>
          <IconSymbol name="location.fill" size={24} color={colors.tint} />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]}>
            {activity || 'Location'}
          </Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>{timestamp}</Text>
        </View>
      </View>

      <View style={styles.content}>
        {address ? (
          <Text style={[styles.address, { color: colors.text }]} numberOfLines={2}>
            {address}
          </Text>
        ) : (
          <Text style={[styles.coordinates, { color: colors.textSecondary }]}>
            {latitude.toFixed(6)}, {longitude.toFixed(6)}
          </Text>
        )}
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
    marginBottom: 12,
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
    marginTop: 4,
  },
  address: {
    fontSize: 14,
    lineHeight: 20,
  },
  coordinates: {
    fontSize: 13,
    fontFamily: 'monospace',
  },
});
