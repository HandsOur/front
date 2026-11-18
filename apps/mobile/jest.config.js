module.exports = {
  preset: '@react-native/jest-preset',
  // NativeWind 가 읽는 global.css 는 jest 환경(babel JS 파서)에선 구문 자체가 아니다.
  moduleNameMapper: {
    '\\.css$': '<rootDir>/__mocks__/cssMock.js',
  },
  // 기본 preset 은 react-native 계열만 변환 대상에 올린다. 이 앱이 추가한 라이브러리
  // (navigation, webview, screens, safe-area-context, nativewind)는 node_modules 안에
  // ESM(import/export)으로 배포돼 babel 변환이 필요하다.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-native-.*|nativewind|react-native-css-interop)/)',
  ],
};
