import { useCallback, useState } from 'react';
import { FlatList, Share, StyleSheet, Text, View } from 'react-native';

import { useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { and, desc, eq, or } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { Stack, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import SavedItemCard from '@/components/saved-item-card';
import { SavedItem, savedItems } from '@/db/schema';
import { COLORS } from '@/utils/Colors';

const SavesPage = () => {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<SavedItem[]>([]);

  const { user } = useUser();
  const db = useSQLiteContext();
  const drizzleDb = drizzle(db);

  const loadSavedItems = async () => {
    try {
      const result = await drizzleDb
        .select()
        .from(savedItems)
        .where(
          and(
            eq(savedItems.is_deleted, false),
            or(
              eq(savedItems.user_id, user?.id ?? ''),
              eq(savedItems.user_id, '1')
            )
          )
        )
        .orderBy(desc(savedItems.created_at));

      setItems(result);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSavedItems();
    }, [])
  );

  const handleMore = async (item: SavedItem) => {};
  const handleShare = async (item: SavedItem) => {
    try {
      Share.share({
        message: `${item.title || 'Check out this article'}\n${item.url}`,
      });
    } catch (error) {
      console.log('Share error ', error);
    }
  };

  const handleToggleFavorite = async (item: SavedItem) => {
    try {
      await drizzleDb
        .update(savedItems)
        .set({ is_favorite: !item.is_favorite })
        .where(eq(savedItems.id, item.id));

      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, is_favorite: !i.is_favorite } : i
        )
      );
    } catch (error) {
      console.log('toggle favorite error ', error);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerSearchBarOptions: {
            textColor: 'black',
            placeholder: 'Search',
            hintTextColor: 'black',
            headerIconColor: COLORS.textDark,
          },
        }}
      />

      <FlatList
        data={items}
        showsVerticalScrollIndicator={false}
        style={{ marginBottom: 80, flex: 1 }}
        contentContainerStyle={styles.listContent}
        contentInsetAdjustmentBehavior="automatic"
        renderItem={({ item }) => (
          <SavedItemCard
            item={item}
            onMore={handleMore}
            onShare={handleShare}
            onToggleFavorite={handleToggleFavorite}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={() => (
          <>
            {loading ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>Loading</Text>
              </View>
            ) : items.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="heart" size={48} color={COLORS.textLight} />
                <Text style={styles.emptyTitle}>No saves found</Text>
                <Text style={styles.emptyDescription}>
                  Your saved articles will appear here.
                </Text>
              </View>
            ) : null}
          </>
        )}
      />
    </>
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 10,
    paddingBottom: 60,
  },

  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginStart: 20,
  },

  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyStateText: {
    fontSize: 22,
    fontWeight: 600,
    color: COLORS.textDark,
  },

  emptyTitle: {
    fontSize: 22,
    marginTop: 20,
    marginBottom: 6,
    fontWeight: 600,
    color: COLORS.textDark,
  },

  emptyDescription: {
    fontSize: 16,
    color: COLORS.textDark,
  },
});

export default SavesPage;
