import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  Icon,
  Label,
  NativeTabs,
  VectorIcon,
} from 'expo-router/unstable-native-tabs';

import { COLORS } from '@/utils/Colors';

export default function RootLayout() {
  return (
    <NativeTabs
      tintColor={COLORS.textDark}
      labelStyle={{ selected: { color: 'white' } }}
    >
      <NativeTabs.Trigger name="home">
        <Label>Home</Label>
        <Icon
          src={<VectorIcon family={MaterialCommunityIcons} name="home" />}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="saves">
        <Label>Saves</Label>
        <Icon
          src={<VectorIcon family={MaterialCommunityIcons} name="heart" />}
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="settings">
        <Label>Settings</Label>
        <Icon src={<VectorIcon family={MaterialCommunityIcons} name="cog" />} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
