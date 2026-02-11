import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DailyCard } from '@/components/daily-card';

export default function CalendarScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Generate mock data for the past 7 days
  const generateDailyCards = () => {
    const cards = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      
      const dateString = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      
      const dayOfWeek = date.toLocaleDateString('en-US', {
        weekday: 'long',
      });
      
      // Mock summaries
      const summaries = [
        'Productive day with 5 meetings, code reviews, and feature implementation. Completed design mockups.',
        'Focused on deep work, finished authentication module. Team collaboration in afternoon.',
        'Client presentation went well. Started planning next sprint. Evening workout session.',
        'Light day with team planning. Reviewed documentation and fixed minor bugs.',
        'Heavy development day. Implemented API endpoints and database migrations. Coffee chat with team.',
        'Sprint retrospective and planning. Worked on UI improvements and user feedback.',
        'Weekend relaxation, reading, and personal projects. Planned upcoming week.',
      ];
      
      cards.push({
        date: dateString,
        dayOfWeek: dayOfWeek,
        summary: summaries[i],
        activityCount: Math.floor(Math.random() * 8) + 3,
        isToday: i === 0,
      });
    }
    
    return cards;
  };

  const dailyCards = generateDailyCards();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Calendar</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Daily summaries and activities
          </Text>
        </View>

        <View style={styles.cardsContainer}>
          {dailyCards.map((card, index) => (
            <DailyCard
              key={index}
              date={card.date}
              dayOfWeek={card.dayOfWeek}
              summary={card.summary}
              activityCount={card.activityCount}
              onPress={() => {
                // Navigate to day detail
                console.log('Navigate to', card.date);
              }}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '400',
  },
  cardsContainer: {
    paddingBottom: 20,
  },
});
