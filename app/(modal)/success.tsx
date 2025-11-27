import { View } from 'react-native';

import { router } from 'expo-router';

import SavedConfirmation from '@/components/saved-confirmation';
import { COLORS } from '@/utils/Colors';

const Page = () => {
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.white, height: '100%' }}>
      <SavedConfirmation onDismiss={() => router.dismiss()} />
    </View>
  );
};

export default Page;
