import { useEffect, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import RenderHtml from '@/components/render-html';
import RenderSkeleton from '@/components/render-skeleton';
import { SavedItem, savedItems } from '@/db/schema';
import { COLORS } from '@/utils/Colors';

const Page = () => {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [articleContent, setArticleContent] = useState('');
  const [contentLoading, setContentLoading] = useState(true);
  const [article, setArticle] = useState<SavedItem | null>(null);

  const db = useSQLiteContext();
  const drizzleDb = drizzle(db);

  useEffect(() => {
    loadArticle();
  }, [id]);

  const loadArticle = async () => {
    try {
      const [result] = await drizzleDb
        .select()
        .from(savedItems)
        .where(eq(savedItems.id, id));

      setArticle(result);
      setArticleContent(result.content || '');
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
      setContentLoading(false);
    }
  };

  const handleOpenInWeb = () => {
    if (article?.url) {
      Linking.openURL(article.url);
    }
  };

  const onRemoveArticle = async () => {
    await drizzleDb
      .update(savedItems)
      .set({ is_deleted: true })
      .where(eq(savedItems.id, id));

    router.dismiss();
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerLargeTitle: false,
          title: loading ? 'Archive' : article?.domain || 'Archive',
          headerRight: () => (
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerButton}>
                <Feather name="pocket" size={24} color={COLORS.textDark} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleOpenInWeb}
                style={styles.headerButton}
              >
                <MaterialCommunityIcons
                  size={24}
                  name="apple-safari"
                  color={COLORS.textDark}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onRemoveArticle}
                style={styles.headerButton}
              >
                <Ionicons
                  size={24}
                  color={COLORS.textDark}
                  name="ellipsis-horizontal"
                />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {loading || contentLoading ? (
          <RenderSkeleton />
        ) : (
          <View style={styles.content}>
            <Text style={styles.domain}>{article?.domain}</Text>

            {articleContent ? (
              <RenderHtml
                url={article?.url ?? ''}
                articleContent={articleContent}
              />
            ) : (
              <Text style={styles.noContent}>Content not available</Text>
            )}
          </View>
        )}
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    padding: 20,
  },
  domain: {
    fontSize: 14,
    color: COLORS.textGray,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textDark,
    lineHeight: 34,
    marginBottom: 20,
  },
  noContent: {
    fontSize: 16,
    lineHeight: 24,
    color: COLORS.textGray,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 40,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    marginLeft: 16,
  },
});

export default Page;
