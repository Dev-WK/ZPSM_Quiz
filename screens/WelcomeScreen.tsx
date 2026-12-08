import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FONTS } from '../theme/fonts.ts';

type Props = {
  onAccept: () => void;
};

export default function WelcomeScreen({ onAccept }: Props) {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.content}>
        <Text style={styles.title}>Zanim zaczniemy</Text>
        <Text style={styles.body}>
          Aplikacja przechowuje wyniki quizów wyłącznie na tym urządzeniu. Wynik zawiera podany
          pseudonim, liczbę punktów i nazwę testu.
        </Text>
        <Text style={styles.body}>
          Ten ekran pojawia się tylko przy pierwszym uruchomieniu.
        </Text>
      </View>

      <Pressable style={styles.button} onPress={onAccept}>
        <Text style={styles.buttonText}>Akceptuję</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    justifyContent: 'space-between',
  },
  content: {
    marginTop: 40,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#102A43',
    fontFamily: FONTS.heading,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#486581',
    fontFamily: FONTS.body,
  },
  button: {
    backgroundColor: '#102A43',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONTS.heading,
  },
});