import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export const fontFamilies = {
  regular: fontFamily,
  medium: fontFamily,
  semibold: fontFamily,
  bold: fontFamily,
  display: fontFamily,
} as const;

export function useFontLoader() {
  const [isLoaded] = useState(true);
  return isLoaded;
}
