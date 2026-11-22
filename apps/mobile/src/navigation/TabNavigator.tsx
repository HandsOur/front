import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { semantic } from '@hands-our/config/tailwind-preset';
import type { TabName } from '@hands-our/bridge';
import { TABS } from './tabs';

export type TabParamList = Record<TabName, undefined>;

const Tab = createBottomTabNavigator<TabParamList>();

interface TabIconProps {
  color: string;
  focused: boolean;
}

// 아이콘 렌더 함수는 모듈에서 한 번만 만든다. 렌더마다 새로 만들면 탭 바가 아이콘을 매번 다시 마운트한다.
const SCREENS = TABS.map(({ name, label, Icon, Screen }) => ({
  name,
  label,
  Screen,
  renderIcon: ({ color, focused }: TabIconProps) => <Icon color={color} size={24} strokeWidth={focused ? 2.5 : 2} />,
}));

/** 하단 탭 3개 — 사전 / 즐겨찾기 / 학습. 탭 화면은 전부 네이티브다. */
export const TabNavigator = (): React.JSX.Element => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      // 탭 바 높이는 고정이라 라벨이 커지면 홈 인디케이터와 겹친다 (글자 크기 2.0 에서 확인). 본문 글자는 그대로 커진다.
      tabBarAllowFontScaling: false,
      tabBarActiveTintColor: semantic.brand.DEFAULT,
      tabBarInactiveTintColor: semantic.text.disabled,
    }}
  >
    {SCREENS.map(({ name, label, Screen, renderIcon }) => (
      <Tab.Screen key={name} name={name} component={Screen} options={{ title: label, tabBarIcon: renderIcon }} />
    ))}
  </Tab.Navigator>
);
