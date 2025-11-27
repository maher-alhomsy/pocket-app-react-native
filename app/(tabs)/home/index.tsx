import { useState } from 'react';

import ArticlesFeed from '@/components/articles-feed';
import LoadingShapes from '@/components/loading-shapes';

export default function Index() {
  const [isLoading, setIsLoading] = useState(false);

  if (isLoading) {
    return <LoadingShapes isLoading={isLoading} />;
  }

  return <ArticlesFeed feedSource="react-native" />;
}
