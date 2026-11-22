import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ReactTestRenderer from 'react-test-renderer';
import WebView from 'react-native-webview';
import { WebViewScreen } from '../src/screens/WebViewScreen';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

// `useFocusEffect` 는 내비게이터 안에서만 동작한다. 화면 하나짜리 내비게이터로 감싼다.
const Host = createBottomTabNavigator();
const EventPage = (): React.JSX.Element => <WebViewScreen path="/events/1" />;

let mounted: ReactTestRenderer.ReactTestRenderer | undefined;

afterEach(async () => {
  await ReactTestRenderer.act(() => {
    mounted?.unmount();
  });
  mounted = undefined;
});

const renderScreen = async (): Promise<ReactTestRenderer.ReactTestRenderer> => {
  let tree: ReactTestRenderer.ReactTestRenderer | undefined;

  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={METRICS}>
        <NavigationContainer>
          <Host.Navigator>
            <Host.Screen name="event" component={EventPage} />
          </Host.Navigator>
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

const texts = (tree: ReactTestRenderer.ReactTestRenderer): string[] =>
  tree.root
    .findAllByType(Text)
    .map((node) => node.props.children)
    .flat()
    .filter((child): child is string => typeof child === 'string');

/** 라벨 문구를 품은 가장 안쪽 버튼을 누른다. NativeWind 가 `Pressable` 을 감싸므로 타입이 아니라 `onPress` 로 찾는다. */
const pressByLabel = (tree: ReactTestRenderer.ReactTestRenderer, label: string): void => {
  const buttons = tree.root.findAll(
    (node) =>
      typeof node.props.onPress === 'function' &&
      node.findAllByType(Text).some((text) => text.props.children === label),
  );
  const innermost = buttons[buttons.length - 1];

  if (!innermost) {
    throw new Error(`"${label}" 버튼을 찾지 못했다`);
  }

  innermost.props.onPress();
};

const failLoad = async (tree: ReactTestRenderer.ReactTestRenderer): Promise<void> => {
  await ReactTestRenderer.act(() => {
    tree.root.findByType(WebView).props.onError();
  });
};

describe('WebViewScreen', () => {
  test('넘겨받은 경로의 웹 페이지를 연다', async () => {
    const tree = await renderScreen();

    expect(tree.root.findByType(WebView).props.source).toEqual({ uri: 'http://localhost:3000/events/1' });
  });

  test('페이지 로드에 실패하면 오프라인 화면으로 바뀐다', async () => {
    const tree = await renderScreen();

    await failLoad(tree);

    expect(texts(tree)).toContain('페이지를 불러오지 못했어요');
    expect(tree.root.findAllByType(WebView)).toHaveLength(0);
  });

  test('오프라인 화면에서 다시 시도를 누르면 웹 페이지를 다시 연다', async () => {
    const tree = await renderScreen();

    await failLoad(tree);
    await ReactTestRenderer.act(() => {
      pressByLabel(tree, '다시 시도');
    });

    expect(tree.root.findAllByType(WebView)).toHaveLength(1);
  });
});
