import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  Icon,
  Label,
  NativeTabs,
  VectorIcon,
} from 'expo-router/unstable-native-tabs';

import { useShareIntentContext } from 'expo-share-intent';

import { COLORS } from '@/utils/Colors';
import { router } from 'expo-router';
import { useEffect } from 'react';

export default function RootLayout() {
  const { hasShareIntent, shareIntent, resetShareIntent } =
    useShareIntentContext();

  useEffect(() => {
    if (hasShareIntent && shareIntent.type === 'weburl' && shareIntent.webUrl) {
      console.log('WE HAVE AN INTENT');

      router.push(
        `/(modal)/add-url?intent=${encodeURIComponent(shareIntent.webUrl)}`
      );
      resetShareIntent();
    }
  }, [hasShareIntent]);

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
