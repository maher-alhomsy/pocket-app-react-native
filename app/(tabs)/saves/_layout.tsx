import { Stack } from 'expo-router';

import { COLORS } from '@/utils/Colors';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';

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

          headerRight: () => (
            <TouchableOpacity>
              <Ionicons name="add" size={24} color={COLORS.textDark} />
            </TouchableOpacity>
          ),
        }}
      />
    </Stack>
  );
};

export default SavesLayout;
