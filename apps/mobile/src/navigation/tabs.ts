import { BookText, GraduationCap, Heart, type LucideIcon } from 'lucide-react-native';
import type { TabName } from '@hands-our/bridge';
import { DictionaryScreen } from '../screens/dictionary/DictionaryScreen';
import { FavoritesScreen } from '../screens/favorites/FavoritesScreen';
import { LearnScreen } from '../screens/learn/LearnScreen';

interface TabDefinition {
  name: TabName;
  label: string;
  Icon: LucideIcon;
  Screen: () => React.JSX.Element;
}

/** 하단 탭 3개. 배열 순서가 곧 탭 바의 순서다. */
export const TABS: readonly TabDefinition[] = [
  { name: 'dictionary', label: '사전', Icon: BookText, Screen: DictionaryScreen },
  { name: 'favorites', label: '즐겨찾기', Icon: Heart, Screen: FavoritesScreen },
  { name: 'learn', label: '학습', Icon: GraduationCap, Screen: LearnScreen },
];
