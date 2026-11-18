const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withNativeWind } = require('nativewind/metro');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * 모노레포 설정 — pnpm 워크스페이스라 `@hands-our/bridge`, `@hands-our/config` 는
 * `node_modules/@hands-our/*` 아래 **심볼릭 링크**로 들어온다 (`packages/*` 를 가리킴).
 * `watchFolders` 로 워크스페이스 루트를 감시 대상에 넣어야 심볼릭 링크가 가리키는
 * 실제 경로(`packages/*`)의 변경을 Metro 가 본다. `nodeModulesPaths` 는 이 앱 자신의
 * `node_modules`(워크스페이스 패키지 심볼릭 링크가 있는 곳)와 루트 `node_modules`
 * (`node-linker=hoisted` 로 끌어올려진 서드파티 패키지가 있는 곳) 둘 다를 모듈 조회
 * 경로에 넣는다.
 */
const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = {
  watchFolders: [workspaceRoot],
  resolver: {
    nodeModulesPaths: [path.resolve(projectRoot, 'node_modules'), path.resolve(workspaceRoot, 'node_modules')],
  },
};

module.exports = withNativeWind(mergeConfig(getDefaultConfig(projectRoot), config), { input: './global.css' });
