import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { findTest } from '../data/tests.ts';
import { addResult } from '../storage/storage.ts';
import type { HomeStackParamList } from '../navigation/types.ts';
import { FONTS } from '../theme/fonts.ts';
type Props = NativeStackScreenProps<HomeStackParamList, 'Score'>;

export default function ScoreScreen({ route, navigation }: Props) {
  const { testId, score, total } = route.params;
  const test = findTest(testId);
  const testName = test ? test.name : testId;

  const [nick, setNick] = useState('');
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    const trimmed = nick.trim();
    if (!trimmed || saved) return;

    await addResult({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      nick: trimmed,
      score,
      total,
      type: testName,
      date: new Date().toISOString().slice(0, 10),
    });

    setSaved(true);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.score}>
        {score} / {total}
      </Text>
      <Text style={styles.testName}>{testName}</Text>

      <TextInput
        style={styles.input}
        placeholder="Pseudonim"
        value={nick}
        onChangeText={setNick}
        editable={!saved}
      />

      <Pressable
        style={[styles.saveButton, (!nick.trim() || saved) && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={!nick.trim() || saved}
      >
        <Text style={styles.saveButtonText}>{saved ? 'Zapisano' : 'Zapisz wynik'}</Text>
      </Pressable>

      <Pressable style={styles.linkButton} onPress={() => navigation.popTo('Home')}>
        <Text style={styles.linkText}>Wróć do listy testów</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  score: { fontSize: 48, fontWeight: '700', color: '#102A43' ,fontFamily: FONTS.heading},
  testName: { fontSize: 18, color: '#486581', marginBottom: 12 ,fontFamily: FONTS.body },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#BCCCDC',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#102A43',
    fontFamily: FONTS.body
  },
  saveButton: {
    width: '100%',
    backgroundColor: '#102A43',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#829AB1',
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' ,fontFamily: FONTS.heading },
  linkButton: { paddingVertical: 10, paddingHorizontal: 16, marginTop: 4 },
  linkText: { fontSize: 16, color: '#1A5276', fontWeight: '600' ,fontFamily: FONTS.body},
});