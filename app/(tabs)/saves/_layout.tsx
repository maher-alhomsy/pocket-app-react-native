import { Stack } from 'expo-router';

import { COLORS } from '@/utils/Colors';

const SavesLayout = () => {
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: COLORS.white },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Saves',
          headerLargeTitle: true,
          headerShadowVisible: false,
          headerLargeTitleShadowVisible: false,
        }}
      />
    </Stack>
  );
};

export default SavesLayout;
