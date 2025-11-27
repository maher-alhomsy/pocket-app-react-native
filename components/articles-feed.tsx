import { useEffect, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@/utils/Colors';
import { desc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as crypto from 'expo-crypto';
import { useSQLiteContext } from 'expo-sqlite';

import { RssArticle, rssArticles, savedItems } from '@/db/schema';
import { useUser } from '@clerk/clerk-expo';
import { router } from 'expo-router';
import ArticleCard from './article-card';

interface Props {
  title?: string;
  maxItems?: number;
  feedSource?: 'expo' | 'react-native';
}

const ArticlesFeed = ({
  maxItems = 10,
  feedSource = 'expo',
  title = 'Expo Articles',
}: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [articles, setArticles] = useState<RssArticle[]>([]);

  const { user } = useUser();
  const db = useSQLiteContext();
  const drizzleDb = drizzle(db);

  const fetchArticles = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/rss-feed?url=${feedSource}`);
      const result = await res.json();

      if (result.success) {
        await drizzleDb.delete(rssArticles);

        const articlesToInsert = result.data.items.map((item: any) => ({
          id: crypto.randomUUID(),
          title: item.title,
          url: item.url,
          description: item.description,
          published_date: item.publishedDate,
          author: item.author,
          category: item.category,
          image_url: item.image,
          source: item.source,
          estimated_read_time: item.estimatedReadTime,
          feed_url: result.data.feedUrl,
          is_saved: false,
        }));

        await drizzleDb.insert(rssArticles).values(articlesToInsert);

        loadArticles();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const loadArticles = async () => {
    try {
      const cachedArticles = await drizzleDb
        .select()
        .from(rssArticles)
        .orderBy(desc(rssArticles.published_date))
        .limit(maxItems);

      if (cachedArticles.length > 0) {
        setArticles(cachedArticles);
        setIsLoading(false);
      } else {
        await fetchArticles();
      }
    } catch (error) {
      console.log('Load articles error: ', error);
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const handleSaveArticle = async (article: RssArticle) => {
    try {
      const [existing] = await drizzleDb
        .select()
        .from(savedItems)
        .where(eq(savedItems.url, article.url));

      if (existing) {
        console.log('Aleady saved');
        return;
      }

      const response = await fetch('/api/parse-url', {
        method: 'POST',
        body: JSON.stringify({ url: article.url }),
      });

      const result = await response.json();

      const itemId = crypto.randomUUID();

      await drizzleDb.insert(savedItems).values({
        id: itemId,
        url: article.url,
        title: article.title,
        excerpt: article.description,
        image_url: article.image_url,
        domain: new URL(article.url).hostname,
        reading_time: article.estimated_read_time,
        user_id: user?.id || '1',
        parsing_status: 'parsed',
        content: result.data.content,
      });

      router.push('/(modal)/success');
    } catch (error) {
      console.log('Parsing failed: ', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    fetchArticles();
  };

  if (isLoading || articles.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading articles</Text>
      </View>
    );
  }

  const renderHeader = () => {
    if (title) {
      return (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
      );
    }
    return null;
  };

  const renderItem = ({ item, index }: { item: RssArticle; index: number }) => {
    if (index === 0) {
      return (
        <>
          {renderHeader()}

          <ArticleCard
            article={item}
            variant="featured"
            onSave={handleSaveArticle}
          />

          <View style={styles.separator} />

          {articles.length > 1 && (
            <ScrollView
              horizontal
              style={styles.horizontalScroll}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollContent}
            >
              {articles.slice(1).map((article) => (
                <View key={article.id} style={styles.compactCardWrapper}>
                  <ArticleCard
                    article={article}
                    onSave={handleSaveArticle}
                    variant="compact"
                  />
                </View>
              ))}
            </ScrollView>
          )}
        </>
      );
    }

    return null;
  };

  return (
    <FlatList
      data={articles}
      renderItem={renderItem}
      style={styles.container}
      onRefresh={handleRefresh}
      refreshing={isRefreshing}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
    />
  );
};

export default ArticlesFeed;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  horizontalScroll: {
    paddingHorizontal: 20,
  },

  horizontalScrollContent: {
    paddingRight: 20,
  },

  compactCardWrapper: {
    marginRight: 16,
    width: 280,
    marginVertical: 4,
  },

  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },

  separator: {
    height: 16,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textDark,
  },
});
