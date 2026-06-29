import { useQuery } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { WalletStat } from '@/components/wallet-stat';
import { sharedStyles } from '@/components/ui';
import { strings, walletStatus } from '@/i18n/pt-BR';
import { api } from '@/services/api';
import { colors, formatCurrency, formatDate, spacing } from '@/theme';

export default function WalletScreen() {
  const wallet = useQuery({ queryKey: ['wallet'], queryFn: api.getWallet });

  if (wallet.isLoading) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Carregando carteira...</Text>
      </View>
    );
  }

  if (wallet.isError) {
    return (
      <View style={styles.center}>
        <Text selectable style={sharedStyles.muted}>Não foi possível carregar sua carteira.</Text>
      </View>
    );
  }

  const data = wallet.data;

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Text selectable style={sharedStyles.title}>{strings.wallet}</Text>
      <View style={styles.stats}>
        <WalletStat label={strings.available} value={data?.available ?? 0} />
        <WalletStat label={strings.pending} value={data?.pending ?? 0} />
        <WalletStat label={strings.totalEarned} value={data?.total ?? 0} />
      </View>
      <View style={styles.actions}>
        <Button title={strings.withdraw} variant="accent" style={{ flex: 1 }} />
        <Button title={strings.addBalance} variant="ghost" style={{ flex: 1 }} />
      </View>
      <Text selectable style={sharedStyles.sectionTitle}>{strings.recentHistory}</Text>
      {!data?.transactions.length && (
        <Text selectable style={sharedStyles.muted}>Nenhuma transação encontrada.</Text>
      )}
      {data?.transactions.map((item) => (
        <Card key={item.id} style={styles.transaction}>
          <View>
            <Text selectable style={styles.transactionTitle}>{item.label}</Text>
            <Text selectable style={sharedStyles.muted}>{formatDate(item.created_at)} • {walletStatus[item.status]}</Text>
          </View>
          <Text selectable style={[styles.amount, { color: item.type === 'in' ? colors.success : colors.danger }]}>
            {item.type === 'in' ? '+' : '-'} {formatCurrency(item.amount)}
          </Text>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: spacing.lg },
  stats: { flexDirection: 'row', gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm },
  transaction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  transactionTitle: { color: colors.textPrimary, fontWeight: '900' },
  amount: { fontWeight: '900' },
});
