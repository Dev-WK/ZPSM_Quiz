import { useEffect, useMemo } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getLastTestsSource, getTests, subscribeTests } from '../db/repository.ts';
import { useRemote } from '../api/useRemote.ts';
import { useIsOnline } from '../api/network.ts';
import ErrorState from '../components/ErrorState.tsx';
import type { HomeNavigation } from '../navigation/types.ts';
import { FONTS } from '../theme/fonts.ts';
import { shuffle } from '../utils/shuffle.ts';

export default function HomeScreen() {
  const navigation = useNavigation<HomeNavigation>();
  const online = useIsOnline();
  const { data, loading, error, reload } = useRemote(() => getTests());

  useEffect(() => subscribeTests(() => void reload()), [reload]);

  const tests = useMemo(() => shuffle(data ?? []), [data]);
  const source = getLastTestsSource();

  const bannerText = !online
    ? 'Brak połączenia - testy pochodzą z pamięci urządzenia.'
    : source === 'network'
      ? 'Pobrano świeże testy z serwera.'
      : source === 'cache'
        ? 'Testy z pamięci urządzenia (aktualizacja raz dziennie).'
        : null;

  return (
    <View style={styles.container}>
      {bannerText && !loading && !error && (
        <View style={[styles.banner, !online ? styles.bannerOffline : styles.bannerInfo]}>
          <Text style={[styles.bannerText, !online ? styles.bannerTextOffline : styles.bannerTextInfo]}>
            {bannerText}
          </Text>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#102A43" />
        </View>
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : tests.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Brak dostępnych testów.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {tests.map((test) => (
            <Pressable
              key={test.id}
              style={styles.card}
              onPress={() => navigation.navigate('Quiz', { testId: test.id, testName: test.name })}
            >
              <Text style={styles.title}>{test.name}</Text>
              <Text style={styles.description}>{test.description}</Text>
              <Text style={styles.meta}>{test.numberOfTasks} pytań</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
        <Pressable style={styles.footer} onPress={() => navigation.navigate('Results')}>
          <Text style={styles.footerText}>Wyniki</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  banner: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  bannerOffline: { backgroundColor: '#FDF3E3' },
  bannerInfo: { backgroundColor: '#F0F4F8' },
  bannerText: { fontSize: 13, fontFamily: FONTS.body, textAlign: 'center' },
  bannerTextOffline: { color: '#8A5A00' },
  bannerTextInfo: { color: '#486581' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { fontSize: 16, fontFamily: FONTS.body, color: '#627D98' },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#F2F5F8',
    padding: 16,
    borderRadius: 12,
    gap: 4,
  },
  title: { fontSize: 20, fontFamily: FONTS.heading, color: '#102A43' },
  description: { fontSize: 14, fontFamily: FONTS.body, color: '#486581' },
  meta: { fontSize: 13, fontFamily: FONTS.body, color: '#627D98', marginTop: 4 },
  footerSafeArea: { backgroundColor: '#102A43' },
  footer: { paddingVertical: 18, alignItems: 'center' },
  footerText: { color: '#fff', fontSize: 16, fontFamily: FONTS.heading },
});