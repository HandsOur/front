import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { TabName } from '@hands-our/bridge';
import { WebViewScreen } from '../screens/WebViewScreen';

export type TabParamList = Record<TabName, undefined>;

const Tab = createBottomTabNavigator<TabParamList>();

/**
 * 하단 탭 3개 — 사전 / 즐겨찾기 / 학습. 탭마다 {@link WebViewScreen} 하나씩 (webview-strategy 4.1절).
 *
 * **탭을 바꿔도 웹뷰를 파괴하지 않는다 (스펙 6.1절)** — bottom-tabs 는 기본적으로
 * `unmountOnBlur` 가 꺼져 있다. 한 번 포커스를 받아 마운트된 화면은 다른 탭으로
 * 전환돼도(블러) 마운트 상태를 유지하고 화면에서만 가려진다. 그래서 여기서
 * `unmountOnBlur` 를 건드리지 않는 것 자체가 "유지" 를 보장하는 방법이다 —
 * 켜면 오히려 전환마다 웹뷰가 다시 만들어진다.
 */
export const TabNavigator = (): React.JSX.Element => (
  <Tab.Navigator screenOptions={{ headerShown: false }}>
    <Tab.Screen name="dictionary" options={{ title: '사전' }}>
      {() => <WebViewScreen tab="dictionary" />}
    </Tab.Screen>
    <Tab.Screen name="favorites" options={{ title: '즐겨찾기' }}>
      {() => <WebViewScreen tab="favorites" />}
    </Tab.Screen>
    <Tab.Screen name="learn" options={{ title: '학습' }}>
      {() => <WebViewScreen tab="learn" />}
    </Tab.Screen>
  </Tab.Navigator>
);
