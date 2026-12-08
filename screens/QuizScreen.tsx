import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { findTest } from '../data/tests.ts';
import { getTasks } from '../data/tasks.ts';
import type { HomeStackParamList } from '../navigation/types.ts';
import { FONTS } from '../theme/fonts.ts';    
type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

export default function QuizScreen({ route, navigation }: Props) {
  const { testId } = route.params;
  const test = findTest(testId);
  const tasks = getTasks(testId);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [remaining, setRemaining] = useState(tasks[0]?.duration ?? 0);

  const task = tasks[index];

  // Reset stanu, jeśli użytkownik przełączy test bezpośrednio z szuflady
  useEffect(() => {
    const nextTasks = getTasks(testId);
    setIndex(0);
    setScore(0);
    setRemaining(nextTasks[0]?.duration ?? 0);
  }, [testId]);

  useEffect(() => {
    if (!task) return;

    const timer = setInterval(() => {
      setRemaining((left) => (left <= 0 ? 0 : left - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [index, task]);

  function handleAnswer(isCorrect: boolean) {
    const gained = isCorrect ? 1 : 0;
    const nextIndex = index + 1;

    if (nextIndex >= tasks.length) {
      navigation.replace('Score', {
        testId,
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
    if (task && remaining === 0) {
      handleAnswer(false);
    }
  }, [remaining]);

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
          {test ? test.name : testId} • {index + 1} z {tasks.length}
        </Text>
        <Text style={styles.timer}>{remaining} s</Text>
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
  emptyText: { fontSize: 16, color: '#486581',fontFamily: FONTS.body },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: { fontSize: 14, color: '#627D98',fontFamily: FONTS.body },
  timer: { fontSize: 14, fontWeight: '600', color: '#486581',fontFamily: FONTS.heading},
  question: { fontSize: 22, fontWeight: '600', color: '#102A43', lineHeight: 30,fontFamily: FONTS.heading},
  answers: { gap: 12 },
  answerButton: {
    borderWidth: 1,
    borderColor: '#BCCCDC',
    borderRadius: 10,   
    padding: 16,
    backgroundColor: '#fff',
  },
  answerText: { fontSize: 16, color: '#102A43',fontFamily: FONTS.body },
});