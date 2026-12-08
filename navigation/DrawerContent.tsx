import { useEffect, useState } from 'react';
import {
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { StyleSheet, Text } from 'react-native';
import type { TestSummary } from '../data/tests.ts';
import { fetchTests } from '../api/client.ts';
import { FONTS } from '../theme/fonts.ts';

export default function DrawerContent(props: DrawerContentComponentProps) {
  const [tests, setTests] = useState<TestSummary[]>([]);

  useEffect(() => {
    let active = true;
    fetchTests()
      .then((data) => {
        if (active) setTests(data);
      })
      .catch((err) => console.warn(err));
    return () => {
      active = false;
    };
  }, []);

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />
      <Text style={styles.sectionLabel}>Testy</Text>
      {tests.map((test) => (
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
      ))}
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
});