import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { Result } from '../data/results.ts';
import { getResults } from '../storage/storage.ts';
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
  const [results, setResults] = useState<Result[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadResults = useCallback(async () => {
    const data = await getResults();
    setResults(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadResults();
    }, [loadResults])
  );

  async function refresh() {
    setRefreshing(true);
    try {
      await loadResults();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={results.length === 0 ? styles.emptyContainer : styles.content}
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
  emptyContainer: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyText: { fontSize: 16, color: '#627D98', fontFamily: FONTS.body },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F2F5F8',
    padding: 16,
    borderRadius: 12,
  },
  left: { gap: 4 },
  nick: { fontSize: 18, fontWeight: '700', color: '#102A43', fontFamily: FONTS.heading },
  meta: { fontSize: 13, color: '#627D98', fontFamily: FONTS.body },
  score: { fontSize: 18, fontWeight: '700', color: '#102A43', fontFamily: FONTS.heading },
});