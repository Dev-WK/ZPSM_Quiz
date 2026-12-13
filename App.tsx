import 'react-native-gesture-handler';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Merriweather_700Bold } from '@expo-google-fonts/merriweather';
import { OpenSans_400Regular } from '@expo-google-fonts/open-sans';
import RootNavigator from './navigation/RootNavigator.tsx';
import WelcomeScreen from './screens/WelcomeScreen.tsx';
import { acceptTerms, hasAcceptedTerms } from './storage/storage.ts';
import { initDatabase } from './db/database.ts';

export default function App() {
  const [fontsReady] = useFonts({
    Merriweather_700Bold,
    OpenSans_400Regular,
  });
  const [accepted, setAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    initDatabase()
      .then(() => hasAcceptedTerms())
      .then((value) => setAccepted(value === true))
      .catch(() => setAccepted(false));
  }, []);

  async function handleAccept() {
    await acceptTerms();
    setAccepted(true);
  }

  return (
    <SafeAreaProvider>
      {!fontsReady || accepted === null ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#102A43" />
        </View>
      ) : !accepted ? (
        <WelcomeScreen onAccept={handleAccept} />
      ) : (
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});