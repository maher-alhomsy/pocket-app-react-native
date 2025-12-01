import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useUser } from '@clerk/clerk-expo';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as Crypto from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import SavedConfirmation from '@/components/saved-confirmation';
import { savedItems } from '@/db/schema';
import { COLORS } from '@/utils/Colors';

const AddUrl = () => {
  const { intent } = useLocalSearchParams<{ intent: string }>();

  const [url, setUrl] = useState(intent);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { user } = useUser();
  const db = useSQLiteContext();
  const drizzleDb = drizzle(db);

  const { top } = useSafeAreaInsets();

  const handleSave = async () => {
    if (!url.trim()) return;

    setIsLoading(true);

    try {
      const itemId = Crypto.randomUUID();

      await drizzleDb.insert(savedItems).values({
        id: itemId,
        url: url.trim(),
        user_id: user?.id || '1',
        parsing_status: 'pending',
      });

      const response = await fetch('/api/parse-url', {
        method: 'POST',
        body: JSON.stringify({ url: url.trim() }),
      });

      const result = await response.json();

      if (result.success) {
        await drizzleDb
          .update(savedItems)
          .set({
            title: result.data.title,
            excerpt: result.data.description,
            image_url: result.data.image,
            domain: result.data.domain,
            site_name: result.data.siteName,
            author: result.data.author,
            word_count: result.data.wordCount,
            reading_time: result.data.readingTime,
            content: result.data.content,
            parsing_status: 'parsed',
            extracted_at: result.data.extractedAt,
          })
          .where(eq(savedItems.id, itemId));
      } else {
        await drizzleDb
          .update(savedItems)
          .set({ parsing_status: 'failed' })
          .where(eq(savedItems.id, itemId));
      }

      setIsSaved(true);
    } catch (error) {
      console.error('Failed to save URL:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.dismiss();
  };

  return (
    <View style={[styles.container, { paddingTop: top }]}>
      {!isSaved ? (
        <TouchableOpacity style={styles.closeButton} onPress={handleBack}>
          <Text
            style={{
              color: COLORS.secondary,
              fontSize: 16,
              fontWeight: 500,
            }}
          >
            Close
          </Text>
        </TouchableOpacity>
      ) : null}

      {isSaved && <SavedConfirmation onDismiss={handleBack} />}

      {!isSaved && (
        <KeyboardAvoidingView
          behavior="padding"
          style={styles.keyboardAvoidingView}
        >
          <View style={styles.formContainer}>
            <Text style={styles.title}>Add a URL</Text>
            <TextInput
              value={url}
              keyboardType="url"
              autoCorrect={false}
              style={styles.input}
              onChangeText={setUrl}
              autoCapitalize="none"
            />

            <TouchableOpacity
              onPress={handleSave}
              disabled={!url.trim() || isLoading}
              style={[
                styles.saveButton,
                (!url.trim() || isLoading) && styles.saveButtonDisabled,
              ]}
            >
              <Text style={styles.saveButtonText}>
                {isLoading ? 'Parsing content ...' : 'Save to Pocket'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleBack} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
};

export default AddUrl;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  closeButton: {
    alignSelf: 'flex-end',
    marginTop: 12,
    marginRight: 12,
  },

  keyboardAvoidingView: {
    // flex: 1,
    flexGrow: 1,
  },

  formContainer: {
    // flex: 1,
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 30,
    textAlign: 'center',
  },

  input: {
    backgroundColor: COLORS.itemBackground,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 16,
    minHeight: 52,
    marginBottom: 30,
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 16,
    marginBottom: 16,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },

  saveButtonDisabled: {
    backgroundColor: COLORS.textLight,
  },

  cancelButton: {
    borderWidth: 2,
    borderColor: COLORS.textDark,
    borderRadius: 10,
    paddingVertical: 14,
  },
  cancelButtonText: {
    color: COLORS.textDark,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
});
