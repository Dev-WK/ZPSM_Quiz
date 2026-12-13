import { useEffect, useMemo, useState } from 'react';
import {
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { getTests, refreshTests, subscribeTests } from '../db/repository.ts';
import { useRemote } from '../api/useRemote.ts';
import { FONTS } from '../theme/fonts.ts';
import { pickOne, shuffle } from '../utils/shuffle.ts';

export default function DrawerContent(props: DrawerContentComponentProps) {
  const { data, loading, error, reload } = useRemote(() => getTests());
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => subscribeTests(() => void reload()), [reload]);

  const tests = useMemo(() => shuffle(data ?? []), [data]);

  function handleRandomTest() {
    const picked = pickOne(tests);
    if (!picked) return;
    props.navigation.closeDrawer();
    props.navigation.navigate('Main', {
      screen: 'Quiz',
      params: { testId: picked.id, testName: picked.name },
    });
  }

  async function handleFetchLatest() {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await refreshTests();
    } catch (err) {
      console.warn(err);
    } finally {
      setRefreshing(false);
      props.navigation.closeDrawer();
    }
  }

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />

      <Text style={styles.sectionLabel}>Akcje</Text>
      <DrawerItem
        label="Losowy test"
        labelStyle={{ fontFamily: FONTS.body }}
        onPress={handleRandomTest}
      />
      <DrawerItem
        label={refreshing ? 'Pobieranie...' : 'Pobierz najnowsze testy'}
        labelStyle={{ fontFamily: FONTS.body }}
        onPress={() => void handleFetchLatest()}
      />

      <Text style={styles.sectionLabel}>Testy</Text>

      {loading ? (
        <ActivityIndicator style={styles.loader} size="small" color="#102A43" />
      ) : error ? (
        <DrawerItem
          label="Brak połączenia (odśwież)"
          labelStyle={{ fontFamily: FONTS.body, color: '#627D98' }}
          onPress={() => void reload()}
        />
      ) : (
        tests.map((test) => (
          <DrawerItem
            key={test.id}
            label={test.name}
            labelStyle={{ fontFamily: FONTS.body }}
            onPress={() => {
              props.navigation.closeDrawer();
              props.navigation.navigate('Main', {
                screen: 'Quiz',
                params: { testId: test.id, testName: test.name },
              });
            }}
          />
        ))
      )}
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    fontSize: 13,
    fontFamily: FONTS.heading,
    color: '#627D98',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 6,
  },
  loader: {
    alignSelf: 'flex-start',
    marginLeft: 18,
    marginTop: 8,
  },
});