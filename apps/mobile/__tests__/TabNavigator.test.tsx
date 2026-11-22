import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import WebView from 'react-native-webview';
import { TabNavigator } from '../src/navigation/TabNavigator';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

let mounted: ReactTestRenderer.ReactTestRenderer | undefined;

// 내비게이터는 마운트 뒤에도 상태를 갱신한다. 언마운트하지 않으면 테스트가 끝난 뒤 갱신이 새어 나온다.
afterEach(async () => {
  await ReactTestRenderer.act(() => {
    mounted?.unmount();
  });
  mounted = undefined;
});

const renderTabs = async (): Promise<ReactTestRenderer.ReactTestRenderer> => {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={METRICS}>
        <NavigationContainer>
          <TabNavigator />
        </NavigationContainer>
      </SafeAreaProvider>,
    );
  });

  if (!tree) {
    throw new Error('렌더에 실패했다');
  }

  mounted = tree;

  return tree;
};

/** 화면에 그려진 문자열을 전부 모은다 */
const texts = (tree: ReactTestRenderer.ReactTestRenderer): string[] =>
  tree.root
    .findAllByType(Text)
    .map((node) => node.props.children)
    .flat()
    .filter((child): child is string => typeof child === 'string');

describe('TabNavigator', () => {
  test('앱을 켜면 사전 탭의 네이티브 화면이 보인다', async () => {
    const tree = await renderTabs();

    expect(texts(tree)).toContain('한국수어 단어사전');
  });

  test('탭 라벨이 사전 · 즐겨찾기 · 학습 순서로 있다', async () => {
    const tree = await renderTabs();
    const labels = texts(tree).filter((text) => ['사전', '즐겨찾기', '학습'].includes(text));

    expect(labels).toEqual(['사전', '즐겨찾기', '학습']);
  });

  test('기기 글자 크기를 키워도 탭 라벨은 커지지 않는다 — 커지면 홈 인디케이터와 겹친다', async () => {
    const tree = await renderTabs();
    const labels = tree.root
      .findAllByType(Text)
      .filter((node) => ['사전', '즐겨찾기', '학습'].includes(node.props.children));

    expect(labels.map((node) => node.props.allowFontScaling)).toEqual([false, false, false]);
  });

  test('웹뷰 없이 화면을 그린다 — 인터넷이 없어도 탭이 뜬다', async () => {
    const tree = await renderTabs();

    expect(tree.root.findAllByType(WebView)).toHaveLength(0);
  });
});
