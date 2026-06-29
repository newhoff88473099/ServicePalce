import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Button } from '@/components/button';
import { AppIcon } from '@/components/icon';
import { onboardingSlides, strings } from '@/i18n/pt-BR';
import { colors, radius, spacing } from '@/theme';

export default function SlidesScreen() {
  const [index, setIndex] = useState(0);
  const slide = onboardingSlides[index];
  const isLast = index === onboardingSlides.length - 1;

  return (
    <View style={styles.screen}>
      <View style={styles.logo}>
        <AppIcon name="Wrench" color={colors.accent} size={34} />
      </View>
      <Animated.View key={slide.title} entering={FadeInRight.duration(350)} style={styles.content}>
        <View style={styles.illustration}>
          <AppIcon name={index === 0 ? 'BriefcaseBusiness' : index === 1 ? 'Search' : 'Banknote'} size={94} color={colors.primary} />
        </View>
        <Text selectable style={styles.title}>{slide.title}</Text>
        <Text selectable style={styles.text}>{slide.text}</Text>
      </Animated.View>
      <View style={styles.dots}>
        {onboardingSlides.map((item, dotIndex) => (
          <View key={item.title} style={[styles.dot, dotIndex === index && styles.activeDot]} />
        ))}
      </View>
      {isLast ? (
        <Link href="/(onboarding)/welcome" asChild>
          <Button title={strings.continue} />
        </Link>
      ) : (
        <Button title={strings.next} onPress={() => setIndex((value) => value + 1)} />
      )}
      <Link href="/(onboarding)/welcome" asChild>
        <Pressable style={styles.skip}>
          <Text style={styles.skipText}>Pular</Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg, justifyContent: 'center', gap: spacing.lg },
  logo: { alignSelf: 'center', width: 72, height: 72, borderRadius: radius.pill, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  content: { alignItems: 'center', gap: spacing.lg },
  illustration: { width: 190, height: 190, borderRadius: 95, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 30, fontWeight: '900', color: colors.textPrimary, textAlign: 'center', lineHeight: 36 },
  text: { fontSize: 16, color: colors.textMuted, textAlign: 'center', lineHeight: 23 },
  dots: { flexDirection: 'row', alignSelf: 'center', gap: spacing.sm },
  dot: { width: 9, height: 9, borderRadius: radius.pill, backgroundColor: colors.border },
  activeDot: { width: 28, backgroundColor: colors.primary },
  skip: { alignItems: 'center', padding: spacing.sm },
  skipText: { color: colors.textMuted, fontWeight: '700' },
});
