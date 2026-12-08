import {
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { fetchTests } from '../api/client.ts';
import { useRemote } from '../api/useRemote.ts';
import { FONTS } from '../theme/fonts.ts';

export default function DrawerContent(props: DrawerContentComponentProps) {
  const { data, loading, error, reload } = useRemote(fetchTests);
  const tests = data ?? [];

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />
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
            onPress={() =>
              props.navigation.navigate('Main', {
                screen: 'Quiz',
                params: { testId: test.id, testName: test.name },
              })
            }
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