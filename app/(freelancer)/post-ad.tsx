import { ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { sharedStyles } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';
import { colors, spacing } from '@/theme';

export default function PostAdScreen() {
  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Text selectable style={sharedStyles.title}>{strings.postAd}</Text>
      <Card style={{ gap: spacing.md }}>
        <Text selectable style={styles.label}>{strings.weeklyPlan}</Text>
        <TextInput placeholder={strings.title} style={sharedStyles.input} defaultValue="Manutenção elétrica residencial" />
        <TextInput placeholder={strings.category} style={sharedStyles.input} defaultValue="Eletricista" />
        <TextInput placeholder={strings.price} style={sharedStyles.input} keyboardType="numeric" defaultValue="180" />
        <TextInput placeholder={strings.description} style={[sharedStyles.input, styles.textarea]} multiline defaultValue="Atendo instalações, reparos e revisão de segurança elétrica." />
        <Button title={strings.publish} variant="accent" />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.primary, fontWeight: '900', fontSize: 16 },
  textarea: { minHeight: 110, textAlignVertical: 'top', paddingTop: spacing.md },
});
