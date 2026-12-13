import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getTasks } from '../db/repository.ts';
import { useRemote } from '../api/useRemote.ts';
import ErrorState from '../components/ErrorState.tsx';
import type { HomeStackParamList } from '../navigation/types.ts';
import { FONTS } from '../theme/fonts.ts';
import { shuffleTasks } from '../utils/shuffle.ts';
type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

export default function QuizScreen({ route, navigation }: Props) {
  const { testId, testName } = route.params;
  const displayName = testName ?? testId;

  const { data, loading, error, reload } = useRemote(() => getTasks(testId), [testId]);
  const tasks = useMemo(() => shuffleTasks(data ?? []), [data]);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    setIndex(0);
    setScore(0);
    setRemaining(null);
  }, [testId]);

  const task = tasks[index];

  useEffect(() => {
    if (!loading && task) {
      setRemaining(task.duration);
    }
  }, [loading, index, task]);

  useEffect(() => {
    if (loading || !task) return;

    const timer = setInterval(() => {
      setRemaining((left) => (left === null ? null : left <= 0 ? 0 : left - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, index, task]);

  function handleAnswer(isCorrect: boolean) {
    const gained = isCorrect ? 1 : 0;
    const nextIndex = index + 1;

    if (nextIndex >= tasks.length) {
      navigation.replace('Score', {
        testId,
        testName: displayName,
        score: score + gained,
        total: tasks.length,
      });
    } else {
      setScore((prev) => prev + gained);
      setIndex(nextIndex);
      setRemaining(tasks[nextIndex].duration);
    }
  }

  useEffect(() => {
    if (!loading && task && remaining === 0) {
      handleAnswer(false);
    }
  }, [loading, remaining]);

  if (loading) {
    return (
      <View style={styles.empty}>
        <ActivityIndicator size="large" color="#102A43" />
      </View>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  if (!task) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Ten test nie ma jeszcze pytań.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.meta}>
          {displayName} • {index + 1} z {tasks.length}
        </Text>
        <Text style={styles.timer}>{remaining ?? task.duration} s</Text>
      </View>

      <Text style={styles.question}>{task.question}</Text>

      <View style={styles.answers}>
        {task.answers.map((answer) => (
          <Pressable
            key={answer.content}
            style={styles.answerButton}
            onPress={() => handleAnswer(answer.isCorrect)}
          >
            <Text style={styles.answerText}>{answer.content}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20, gap: 20 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  emptyText: { fontSize: 16, fontFamily: FONTS.body, color: '#486581' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: { fontSize: 14, fontFamily: FONTS.body, color: '#627D98', flexShrink: 1 },
  timer: { fontSize: 14, fontFamily: FONTS.heading, color: '#486581' },
  question: { fontSize: 20, fontFamily: FONTS.heading, color: '#102A43', lineHeight: 28 },
  answers: { gap: 12 },
  answerButton: {
    borderWidth: 1,
    borderColor: '#BCCCDC',
    borderRadius: 10,
    padding: 16,
    backgroundColor: '#fff',
  },
  answerText: { fontSize: 16, fontFamily: FONTS.body, color: '#102A43' },
});