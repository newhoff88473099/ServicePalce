import { useQuery } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Button } from '@/components/button';
import { api } from '@/services/api';
import { strings } from '@/i18n/pt-BR';
import { colors, spacing } from '@/theme';

export default function ClientMap() {
  const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);
  const [permissionError, setPermissionError] = useState('');

  useEffect(() => {
    async function loadLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionError('Permita o acesso à localização para ver profissionais próximos.');
        return;
      }
      const current = await Location.getCurrentPositionAsync({});
      setLocation(current.coords);
    }
    loadLocation();
  }, []);

  const professionals = useQuery({
    queryKey: ['professionals-nearby', location?.latitude, location?.longitude],
    queryFn: () => api.getProfessionalsNearby(location!.latitude, location!.longitude),
    enabled: !!location,
  });

  if (!location && !permissionError) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const initialRegion = location
    ? { latitude: location.latitude, longitude: location.longitude, latitudeDelta: 0.04, longitudeDelta: 0.04 }
    : { latitude: -23.5505, longitude: -46.6333, latitudeDelta: 0.04, longitudeDelta: 0.04 };

  return (
    <View style={styles.screen}>
      <MapView style={StyleSheet.absoluteFill} initialRegion={initialRegion}>
        {professionals.data?.map((professional) => (
          <Marker
            key={professional.id}
            coordinate={{ latitude: professional.latitude ?? 0, longitude: professional.longitude ?? 0 }}
            pinColor={colors.accent}
            title={professional.profile.full_name}
            description={professional.service?.title ?? ''}
          />
        ))}
      </MapView>
      <View style={styles.panel}>
        <Text selectable style={styles.title}>{strings.nearbyPros}</Text>
        {!!permissionError && <Text selectable style={styles.error}>{permissionError}</Text>}
        <Button title={strings.seeOrders} variant="accent" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  centered: { alignItems: 'center', justifyContent: 'center' },
  panel: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.xl, backgroundColor: colors.card, borderRadius: 20, padding: spacing.md, gap: spacing.sm },
  title: { color: colors.textPrimary, fontSize: 18, fontWeight: '900' },
  error: { color: colors.danger, fontSize: 13, fontWeight: '700' },
});
