import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Result } from '../data/results.ts';
import { fetchResults } from '../api/client.ts';
import { useRemote } from '../api/useRemote.ts';
import ErrorState from '../components/ErrorState.tsx';
import { FONTS } from '../theme/fonts.ts';

function ResultRow({ result }: { result: Result }) {
  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <Text style={styles.nick}>{result.nick}</Text>
        <Text style={styles.meta}>
          {result.type} • {result.date}
        </Text>
      </View>
      <Text style={styles.score}>
        {result.score}/{result.total}
      </Text>
    </View>
  );
}

export default function ResultsScreen() {
  const insets = useSafeAreaInsets();
  const { data, loading, error, reload } = useRemote(fetchResults);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload])
  );

  async function refresh() {
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }

  if (loading && !refreshing) {
    return (
      <View style={styles.emptyContainer}>
        <ActivityIndicator size="large" color="#102A43" />
      </View>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  const results = data ?? [];

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={
        results.length === 0
          ? styles.emptyContainer
          : [styles.content, { paddingBottom: 24 + insets.bottom }]
      }
      data={results}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      ListEmptyComponent={
        <Text style={styles.emptyText}>Nie ma jeszcze żadnych wyników.</Text>
      }
      renderItem={({ item }) => <ResultRow result={item} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, gap: 12 },
  emptyContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  emptyText: { fontSize: 16, fontFamily: FONTS.body, color: '#627D98' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F2F5F8',
    padding: 16,
    borderRadius: 12,
  },
  left: { gap: 4, flexShrink: 1, paddingRight: 12 },
  nick: { fontSize: 18, fontFamily: FONTS.heading, color: '#102A43' },
  meta: { fontSize: 13, fontFamily: FONTS.body, color: '#627D98' },
  score: { fontSize: 18, fontFamily: FONTS.heading, color: '#102A43' },
});