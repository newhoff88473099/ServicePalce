import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button } from '@/components/button';
import { PlanCard } from '@/components/plan-card';
import { sharedStyles } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';
import { api } from '@/services/api';

export default function PlansScreen() {
  const plans = useQuery({ queryKey: ['plans'], queryFn: api.getPlans });
  const [selected, setSelected] = useState('6h');

  return (
    <ScrollView style={sharedStyles.screen} contentContainerStyle={sharedStyles.scroll} contentInsetAdjustmentBehavior="automatic">
      <Text selectable style={sharedStyles.title}>{strings.plansTitle}</Text>
      {plans.data?.map((plan) => (
        <PlanCard key={plan.id} plan={plan} selected={selected === plan.id} onPress={() => setSelected(plan.id)} />
      ))}
      <Button title={strings.continue} />
    </ScrollView>
  );
}
