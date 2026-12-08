import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { addResult } from '../storage/storage.ts';
import { postResult } from '../api/client.ts';
import type { HomeStackParamList } from '../navigation/types.ts';
import { FONTS } from '../theme/fonts.ts';

type Props = NativeStackScreenProps<HomeStackParamList, 'Score'>;
type SaveStatus = 'idle' | 'sent' | 'local-only';

export default function ScoreScreen({ route, navigation }: Props) {
  const { testId, testName, score, total } = route.params;
  const displayName = testName ?? testId;

  const [nick, setNick] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveStatus>('idle');

  async function handleSave() {
    const trimmed = nick.trim();
    if (!trimmed || saving || status !== 'idle') return;

    setSaving(true);
    try {
      await addResult({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        nick: trimmed,
        score,
        total,
        type: displayName,
        date: new Date().toISOString().slice(0, 10),
      });

      try {
        await postResult({ nick: trimmed, score, total, type: displayName });
        setStatus('sent');
      } catch (err) {
        console.warn(err);
        setStatus('local-only');
      }
    } finally {
      setSaving(false);
    }
  }

  const buttonDisabled = !nick.trim() || saving || status !== 'idle';
  const buttonLabel = saving
    ? 'Wysyłanie...'
    : status === 'sent'
      ? 'Wysłano'
      : status === 'local-only'
        ? 'Zapisano na urządzeniu'
        : 'Zapisz wynik';

  return (
    <View style={styles.container}>
      <Text style={styles.score}>
        {score} / {total}
      </Text>
      <Text style={styles.testName}>{displayName}</Text>

      <TextInput
        style={styles.input}
        placeholder="Pseudonim"
        value={nick}
        onChangeText={setNick}
        editable={status === 'idle' && !saving}
      />

      <Pressable
        style={[styles.saveButton, buttonDisabled && styles.saveButtonDisabled]}
        onPress={handleSave}
        disabled={buttonDisabled}
      >
        <Text style={styles.saveButtonText}>{buttonLabel}</Text>
      </Pressable>

      {status === 'sent' && (
        <Text style={styles.statusText}>Zapisano na urządzeniu i wysłano na serwer.</Text>
      )}
      {status === 'local-only' && (
        <Text style={styles.statusText}>
          Zapisano na tym urządzeniu (nie udało się wysłać na serwer).
        </Text>
      )}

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
  score: { fontSize: 48, fontFamily: FONTS.heading, color: '#102A43' },
  testName: { fontSize: 18, fontFamily: FONTS.body, color: '#486581', marginBottom: 12 },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#BCCCDC',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: FONTS.body,
    color: '#102A43',
  },
  saveButton: {
    width: '100%',
    backgroundColor: '#102A43',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonDisabled: { backgroundColor: '#829AB1' },
  saveButtonText: { color: '#fff', fontSize: 16, fontFamily: FONTS.heading },
  statusText: {
    fontSize: 14,
    fontFamily: FONTS.body,
    color: '#486581',
    textAlign: 'center',
  },
  linkButton: { paddingVertical: 10, paddingHorizontal: 16, marginTop: 4 },
  linkText: { fontSize: 16, fontFamily: FONTS.body, color: '#1A5276' },
});