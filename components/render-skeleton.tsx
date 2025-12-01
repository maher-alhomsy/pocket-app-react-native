import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Shimmer } from 'react-native-fast-shimmer';

const RenderSkeleton = () => {
  const { width } = useWindowDimensions();

  return (
    <View style={styles.skeletonContainer}>
      <Shimmer
        style={[styles.skeletonItem, { width: width - 40, height: 20 }]}
      />

      <Shimmer
        style={[styles.skeletonItem, { width: width - 80, height: 16 }]}
      />

      {[...Array(12)].map((_, index) => (
        <Shimmer
          key={index}
          style={[
            styles.skeletonItem,
            {
              width: index % 3 === 2 ? width - 120 : width - 40,
              height: 14,
            },
          ]}
        />
      ))}

      <View style={styles.skeletonBlock}>
        <Shimmer
          style={[styles.skeletonItem, { width: width - 40, height: 200 }]}
        />
      </View>

      {[...Array(8)].map((_, index) => (
        <Shimmer
          key={`bottom-${index}`}
          style={[
            styles.skeletonItem,
            {
              width: index % 4 === 3 ? width - 150 : width - 40,
              height: 14,
            },
          ]}
        />
      ))}
    </View>
  );
};

export default RenderSkeleton;

const styles = StyleSheet.create({
  skeletonContainer: {
    padding: 20,
  },
  skeletonItem: {
    marginBottom: 12,
    backgroundColor: '#E5E5E5',
  },
  skeletonBlock: {
    marginVertical: 20,
  },
});
