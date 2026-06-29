import { StyleSheet, Text, View } from 'react-native';
import { Card } from '@/components/card';
import { colors, formatDate, radius, spacing } from '@/theme';
import type { ReviewWithAuthor } from '@/types';

export function ReviewCard({ review }: { review: ReviewWithAuthor }) {
  return (
    <Card style={{ gap: spacing.sm }}>
      <View style={styles.row}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{review.author_name.slice(0, 2).toUpperCase()}</Text></View>
        <View style={{ flex: 1 }}>
          <Text selectable style={styles.name}>{review.author_name}</Text>
          <Text selectable style={styles.date}>{formatDate(review.created_at)}</Text>
        </View>
        <Text selectable style={styles.stars}>{'★'.repeat(review.rating)}</Text>
      </View>
      <Text selectable style={styles.text}>{review.comment}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.accent, fontWeight: '900' },
  name: { color: colors.textPrimary, fontWeight: '800' },
  date: { color: colors.textMuted, fontSize: 12 },
  stars: { color: colors.accent, fontWeight: '900' },
  text: { color: colors.textPrimary, lineHeight: 21 },
});
