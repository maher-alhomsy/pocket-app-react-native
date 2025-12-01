import { useWindowDimensions } from 'react-native';

import RenderHTML from 'react-native-render-html';

import { COLORS } from '@/utils/Colors';

interface Props {
  url: string;
  articleContent: string;
}

const RenderHtml = ({ articleContent, url }: Props) => {
  const { width } = useWindowDimensions();

  return (
    <RenderHTML
      contentWidth={width - 40}
      source={{ html: articleContent, baseUrl: url }}
      classesStyles={{
        avatar__photo: {
          width: 80,
          height: 80,
          borderRadius: 40,
        },
        row: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 10,
        },
      }}
      tagsStyles={{
        p: {
          fontSize: 16,
          lineHeight: 24,
          color: COLORS.textDark,
          marginBottom: 16,
        },
        h1: {
          fontSize: 24,
          fontWeight: 'bold',
          color: COLORS.textDark,
          marginBottom: 16,
          marginTop: 24,
        },
        h2: {
          fontSize: 20,
          fontWeight: 'bold',
          color: COLORS.textDark,
          marginBottom: 12,
          marginTop: 20,
        },
        h3: {
          fontSize: 18,
          fontWeight: '600',
          color: COLORS.textDark,
          marginBottom: 12,
          marginTop: 16,
        },
        a: {
          color: '#007AFF',
          textDecorationLine: 'underline',
        },
        strong: {
          fontWeight: 'bold',
        },
        em: {
          fontStyle: 'italic',
        },
        blockquote: {
          borderLeftWidth: 4,
          borderLeftColor: '#E5E5E5',
          paddingLeft: 16,
          marginLeft: 0,
          marginRight: 0,
          fontStyle: 'italic',
          color: COLORS.textGray,
        },
        ul: {
          marginBottom: 16,
        },
        ol: {
          marginBottom: 16,
        },
        li: {
          fontSize: 16,
          lineHeight: 24,
          color: COLORS.textDark,
          marginBottom: 4,
        },
      }}
      systemFonts={['Arial', 'Helvetica', 'sans-serif']}
    />
  );
};

export default RenderHtml;
