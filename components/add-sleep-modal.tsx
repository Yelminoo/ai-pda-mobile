import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  Platform,
} from 'react-native';
// import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useHealthStore } from '@/src/store/health-store';

interface AddSleepModalProps {
  visible: boolean;
  onClose: () => void;
}

export function AddSleepModal({ visible, onClose }: AddSleepModalProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { addSleepRecord } = useHealthStore();

  const [date, setDate] = useState(new Date());
  const [bedTime, setBedTime] = useState('22:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState<'poor' | 'fair' | 'good' | 'excellent'>('good');
  const [notes, setNotes] = useState('');

  const calculateDuration = () => {
    const [bedHour, bedMin] = bedTime.split(':').map(Number);
    const [wakeHour, wakeMin] = wakeTime.split(':').map(Number);
    
    let duration = (wakeHour * 60 + wakeMin) - (bedHour * 60 + bedMin);
    if (duration < 0) duration += 24 * 60; // Next day
    
    return duration;
  };

  const handleSave = () => {
    const duration = calculateDuration();
    
    addSleepRecord({
      date: date.toISOString().split('T')[0],
      bedTime,
      wakeTime,
      duration,
      quality,
      notes: notes || undefined,
    });

    onClose();
    // Reset form
    setDate(new Date());
    setBedTime('22:00');
    setWakeTime('07:00');
    setQuality('good');
    setNotes('');
  };

  const qualityOptions: Array<'poor' | 'fair' | 'good' | 'excellent'> = [
    'poor',
    'fair',
    'good',
    'excellent',
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Log Sleep</Text>
            <Pressable onPress={onClose}>
              <Text style={[styles.closeButton, { color: colors.tint }]}>Cancel</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.content}>
            <Text style={[styles.label, { color: colors.text }]}>Date</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.cardBackground, color: colors.text, borderColor: colors.border }]}
              value={date.toLocaleDateString()}
              editable={false}
            />

            <Text style={[styles.label, { color: colors.text }]}>Bed Time</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.cardBackground, color: colors.text, borderColor: colors.border }]}
              value={bedTime}
              onChangeText={setBedTime}
              placeholder="22:00"
              placeholderTextColor={colors.textSecondary}
            />

            <Text style={[styles.label, { color: colors.text }]}>Wake Time</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.cardBackground, color: colors.text, borderColor: colors.border }]}
              value={wakeTime}
              onChangeText={setWakeTime}
              placeholder="07:00"
              placeholderTextColor={colors.textSecondary}
            />

            <Text style={[styles.label, { color: colors.text }]}>Quality</Text>
            <View style={styles.qualityContainer}>
              {qualityOptions.map((q) => (
                <Pressable
                  key={q}
                  onPress={() => setQuality(q)}
                  style={[
                    styles.qualityButton,
                    {
                      backgroundColor:
                        quality === q ? colors.tint : colors.cardBackground,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.qualityText,
                      { color: quality === q ? '#fff' : colors.text },
                    ]}
                  >
                    {q}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { color: colors.text }]}>Notes (optional)</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.cardBackground, color: colors.text, borderColor: colors.border }]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Any notes about your sleep..."
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={4}
            />
          </ScrollView>

          <Pressable
            onPress={handleSave}
            style={[styles.saveButton, { backgroundColor: colors.tint }]}
          >
            <Text style={styles.saveButtonText}>Save Sleep Record</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  closeButton: {
    fontSize: 16,
  },
  content: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  qualityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  qualityButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  qualityText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  saveButton: {
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
