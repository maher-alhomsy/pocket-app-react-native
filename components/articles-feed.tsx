import { useCallback, useEffect, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@/utils/Colors';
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
  const [articles, setArticles] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchArticles = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/rss-feed?url=${feedSource}`);
      const result = await res.json();

      console.log(result);

      if (result.success) setArticles(result.data.items);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  }, [feedSource]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  const handleSaveArticle = () => {};
  const handleRefresh = async () => {};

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

  const renderItem = ({ item, index }: { item: any; index: number }) => {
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
