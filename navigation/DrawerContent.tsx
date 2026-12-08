import {
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
  type DrawerContentComponentProps,
} from '@react-navigation/drawer';
import { StyleSheet, Text } from 'react-native';
import { TESTS } from '../data/tests.ts';
import { FONTS } from '../theme/fonts.ts';

export default function DrawerContent(props: DrawerContentComponentProps) {
  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />
      <Text style={styles.sectionLabel}>Testy</Text>
      {TESTS.map((test) => (
        <DrawerItem
          key={test.id}
          label={test.name}
          labelStyle={{ fontFamily: FONTS.body }}
          onPress={() =>
            props.navigation.navigate('Main', {
              screen: 'Quiz',
              params: { testId: test.id },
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
    fontWeight: '600',
    color: '#627D98',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 6,
    fontFamily: FONTS.heading,
  },
});