module.exports = {
  preset: '@react-native/jest-preset',
  // NativeWind 가 읽는 global.css 는 jest 환경(babel JS 파서)에선 구문 자체가 아니다.
  moduleNameMapper: {
    '\\.css$': '<rootDir>/__mocks__/cssMock.js',
    // lucide 는 react-native 조건으로 ESM(.mjs) 빌드를 내주는데 babel-jest 는 .mjs 를 변환하지 않는다.
    // 같은 패키지의 CJS 빌드로 돌린다.
    '^lucide-react-native$': '<rootDir>/../../node_modules/lucide-react-native/dist/cjs/lucide-react-native.js',
  },
  // 기본 preset 은 react-native 계열만 변환 대상에 올린다. 이 앱이 추가한 라이브러리
  // (navigation, webview, screens, safe-area-context, nativewind)는 node_modules 안에
  // ESM(import/export)으로 배포돼 babel 변환이 필요하다.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-.*|nativewind|react-native-css-interop)/)',
  ],
};
