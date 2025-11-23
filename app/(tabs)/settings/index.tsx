import { Button, Text, View } from 'react-native';

import { useAuth, useUser } from '@clerk/clerk-expo';

const Page = () => {
  const { signOut } = useAuth();
  const { user } = useUser();

  return (
    <View>
      <Text>Your account: {user?.emailAddresses[0].emailAddress}</Text>

      <Button title="Sign Out" onPress={() => signOut()} />
    </View>
  );
};

export default Page;
