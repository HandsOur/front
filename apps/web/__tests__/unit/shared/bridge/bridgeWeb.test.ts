import { afterEach, describe, expect, it, vi } from 'vitest';

import { BridgeError, METHOD_TIMEOUT_MS } from '@hands-our/bridge';
import { __resetForTest, call, can, install, isWebView, notify } from '@hands-our/bridge/web';

afterEach(() => {
  __resetForTest();
  delete window.ReactNativeWebView;
  vi.useRealTimers();
});

describe('브라우저 환경 (브릿지 없음)', () => {
  it('isWebView 는 false 를 돌려준다', () => {
    expect(isWebView()).toBe(false);
  });

  it('can 은 어떤 메서드에 대해서도 false 를 돌려준다', () => {
    expect(can('auth.refresh')).toBe(false);
  });

  it('notify 는 던지지 않고 false 를 돌려준다', () => {
    expect(() => notify('app.ready')).not.toThrow();
    expect(notify('app.ready')).toBe(false);
  });

  it('call 은 UNSUPPORTED_METHOD 로 reject 된다', async () => {
    const promise = call('auth.refresh');

    await expect(promise).rejects.toBeInstanceOf(BridgeError);
    await expect(promise).rejects.toMatchObject({ code: 'UNSUPPORTED_METHOD' });
  });
});

describe('웹뷰 환경 (ReactNativeWebView 존재)', () => {
  it('notify 는 postMessage 로 type/payload 봉투를 보내고 requestId 를 붙이지 않는다', () => {
    const postMessage = vi.fn();

    window.ReactNativeWebView = { postMessage };

    notify('favorites.changed', { signId: 'hello', favorited: true });

    const envelope = JSON.parse(postMessage.mock.calls[0][0] as string);

    expect(envelope).toEqual({
      v: 1,
      type: 'favorites.changed',
      payload: { signId: 'hello', favorited: true },
    });
  });

  it('call 은 requestId 를 붙여 보내고, 같은 requestId 로 응답 이벤트가 오면 resolve 된다', async () => {
    const postMessage = vi.fn();

    window.ReactNativeWebView = { postMessage };

    const uninstall = install();
    const promise = call('auth.refresh');

    const sentEnvelope = JSON.parse(postMessage.mock.calls[0][0] as string);

    expect(typeof sentEnvelope.requestId).toBe('string');

    window.dispatchEvent(
      new CustomEvent('hands-our:bridge', {
        detail: { type: 'auth.refresh', requestId: sentEnvelope.requestId, payload: { status: 'signedOut' } },
      }),
    );

    await expect(promise).resolves.toEqual({ status: 'signedOut' });

    uninstall();
  });

  it('응답이 오지 않으면 타임아웃으로 reject 된다', async () => {
    vi.useFakeTimers();

    window.ReactNativeWebView = { postMessage: vi.fn() };

    const uninstall = install();
    const promise = call('auth.refresh');
    const assertion = expect(promise).rejects.toMatchObject({ code: 'TIMEOUT' });

    await vi.advanceTimersByTimeAsync(METHOD_TIMEOUT_MS['auth.refresh'] ?? 0);
    await assertion;

    uninstall();
  });
});
