import {
  type GestureResponderEvent,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { RssArticle } from '@/db/schema';
import { COLORS } from '@/utils/Colors';

interface Props {
  article: RssArticle;
  onSave: (article: RssArticle) => void;
  variant?: 'featured' | 'compact';
}

const ArticleCard = ({ article, onSave, variant }: Props) => {
  const hasImage = article.image_url && article.image_url.length > 0;

  const handlePress = () => {
    if (article.url) {
      Linking.openURL(article.url);
    }
  };

  const handleClick = (e: GestureResponderEvent) => {
    e.stopPropagation();
    onSave(article);
  };

  if (variant === 'featured') {
    return (
      <TouchableOpacity style={styles.featuredCard} onPress={handlePress}>
        {hasImage && (
          <Image
            source={{ uri: article.image_url || '' }}
            style={styles.featuredImage}
          />
        )}

        <View style={styles.featuredContent}>
          <Text style={styles.featuredTitle} numberOfLines={2}>
            {article.title}
          </Text>

          <View style={styles.cardActions}>
            <View style={styles.featuredMeta}>
              <Text style={styles.metaText}>{article.source}</Text>
              <Text style={styles.metaText}>
                • {article.estimated_read_time} min read
              </Text>
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleClick}>
              <Image
                source={require('@/assets/images/icon.png')}
                style={{ width: 24, height: 24 }}
              />

              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.compactCard} onPress={handlePress}>
      <View style={styles.compactContent}>
        {/* First row: Title and Image */}
        <View style={styles.compactTopRow}>
          <View style={styles.compactTitleContainer}>
            <Text style={styles.compactTitle} numberOfLines={2}>
              {article.title}
            </Text>
          </View>

          {hasImage && (
            <Image
              source={{ uri: article.image_url || '' }}
              style={styles.compactImage}
            />
          )}
        </View>

        {/* Second row: Meta and Save button */}
        <View style={styles.compactBottomRow}>
          <View style={styles.compactMeta}>
            <Text style={styles.metaText}>{article.source}</Text>
            <Text style={styles.metaText}>
              • {article.estimated_read_time} min read
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleClick}
            style={styles.compactSaveButton}
          >
            <Image
              source={require('@/assets/images/icon.png')}
              style={{ width: 20, height: 20 }}
            />

            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default ArticleCard;

const styles = StyleSheet.create({
  featuredCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: 'hidden',
    marginHorizontal: 20,
    boxShadow: '0px 0px 10px 0px rgba(0, 0, 0, 0.1)',
    elevation: 4,
  },
  featuredImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f5f5f5',
  },
  featuredContent: {
    padding: 16,
  },
  featuredTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textDark,
    lineHeight: 26,
    marginBottom: 8,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  compactCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0px 0px 10px 0px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  compactContent: {
    padding: 12,
  },
  compactTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  compactTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  compactTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
    lineHeight: 20,
  },
  compactImage: {
    width: 60,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  compactBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compactMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  compactSaveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

  metaText: {
    fontSize: 12,
    color: COLORS.textGray,
    marginRight: 4,
  },

  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },

  saveText: {
    marginLeft: 4,
    fontSize: 12,
    color: COLORS.textGray,
    fontWeight: '500',
  },
});
