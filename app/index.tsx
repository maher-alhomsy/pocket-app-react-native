import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useSSO } from '@clerk/clerk-expo';
import { OAuthStrategy } from '@clerk/types';
import { AntDesign } from '@expo/vector-icons';
import { Link } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

import { COLORS } from '@/utils/Colors';

const Page = () => {
  const { startSSOFlow } = useSSO();

  async function handleSocialLogin(provider: OAuthStrategy) {
    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: provider,
        redirectUrl: 'pocketapp:///',
      });

      if (createdSessionId) {
        setActive?.({
          session: createdSessionId,
          navigate: async ({ session }) => {
            console.log('Navigate Inside');
          },
        });
      }
    } catch (error) {
      console.log(error);
    }
  }

  function openLink() {
    WebBrowser.openBrowserAsync('https://youtube.com');
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.container}>
      <ScrollView style={{ flex: 1 }}>
        <View style={styles.header}>
          <View style={styles.logo}>
            <Image
              source={require('@/assets/images/pocket-logo.png')}
              style={styles.logoIcon}
            />
          </View>

          <Text style={styles.title}>Log In</Text>
        </View>

        <View style={styles.buttonsSection}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleSocialLogin.bind(null, 'oauth_apple')}
          >
            <AntDesign name="apple" size={20} color="#000" />
            <Text style={styles.buttonText}>Continue with Apple</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={handleSocialLogin.bind(null, 'oauth_google')}
          >
            <AntDesign name="google" size={20} color="#000" />
            <Text style={styles.buttonText}>Continue with Google</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.orText}>OR</Text>
          <View style={styles.line} />
        </View>

        <View style={styles.emailSection}>
          <TextInput
            style={styles.emailInput}
            placeholder="E-mail"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity style={styles.nextButton}>
            <Text style={styles.nextButtonText}>Next</Text>
          </TouchableOpacity>

          <Link asChild href="/(tabs)/home" replace>
            <TouchableOpacity style={{ marginTop: 16, alignSelf: 'center' }}>
              <Text style={{ color: COLORS.secondary, fontWeight: 'bold' }}>
                Skip for now
              </Text>
            </TouchableOpacity>
          </Link>
        </View>

        <View style={styles.footer}>
          <Text style={styles.termsText}>
            By proceeding, you agree to:{'\n'}
            Pocket&apos;s{' '}
            <Text style={styles.link} onPress={openLink}>
              Terms of Service
            </Text>{' '}
            and{' '}
            <Text style={styles.link} onPress={openLink}>
              Privacy Notice
            </Text>
            .{'\n'}
            Mozilla Accounts{' '}
            <Text style={styles.link} onPress={openLink}>
              Terms of Service
            </Text>{' '}
            and{' '}
            <Text style={styles.link} onPress={openLink}>
              Privacy Notice
            </Text>
            .
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Page;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    paddingHorizontal: 30,
    paddingTop: 80,
  },

  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 30,
  },
  logoIcon: {
    width: 80,
    height: 80,
  },

  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.textDark,
  },

  buttonsSection: {
    gap: 12,
  },

  buttonText: {
    fontSize: 16,
  },
  button: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderColor: COLORS.border,
  },

  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 30,
    gap: 8,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  orText: { color: COLORS.textLight, fontSize: 14 },

  emailSection: {
    marginBottom: 30,
  },

  emailInput: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },

  nextButton: {
    backgroundColor: COLORS.secondary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  nextButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },

  footer: {
    marginTop: 20,
  },
  termsText: {
    fontSize: 12,
    color: COLORS.textGray,
    textAlign: 'center',
    lineHeight: 18,
  },
  link: {
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
});
