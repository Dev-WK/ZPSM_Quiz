import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TESTS } from '../data/tests.ts';
import type { HomeNavigation } from '../navigation/types.ts';
import { FONTS } from '../theme/fonts.ts';
export default function HomeScreen() {
  const navigation = useNavigation<HomeNavigation>();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.list}>
        {TESTS.map((test) => (
          <Pressable
            key={test.id}
            style={styles.card}
            onPress={() => navigation.navigate('Quiz', { testId: test.id })}
          >
            <Text style={styles.title}>{test.name}</Text>
            <Text style={styles.description}>{test.description}</Text>
            <Text style={styles.meta}>{test.numberOfTasks} pytań</Text>
          </Pressable>
        ))}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>   
        <Pressable
          style={styles.footer}
          onPress={() => navigation.navigate('Results')}
        >
          <Text style={styles.footerText}>Wyniki</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#F2F5F8',
    padding: 16,
    borderRadius: 12,
    gap: 4,
  },
  title: { fontSize: 20, fontWeight: '700', color: '#102A43',fontFamily: FONTS.heading },
  description: { fontSize: 14, color: '#486581',fontFamily: FONTS.body },
  meta: { fontSize: 13, color: '#627D98', marginTop: 4,fontFamily: FONTS.body },
  footerSafeArea: {
    backgroundColor: '#102A43',
  },
  footer: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  footerText: { color: '#fff', fontSize: 16, fontWeight: '600',fontFamily: FONTS.heading },
});