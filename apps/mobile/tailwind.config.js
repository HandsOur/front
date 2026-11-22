/** @type {import('tailwindcss').Config} */
// 토큰 원본은 워크스페이스 프리셋 하나다 (`packages/config/tailwind-preset.js`).
// 여기에 색·크기 값을 복사해 적지 않는다. apps/web/tailwind.config.ts 와 짝이다.
module.exports = {
  // nativewind/preset 이 없으면 Metro 가 시작하지 못한다 (withNativeWind 가 검사한다).
  presets: [require('nativewind/preset'), require('@hands-our/config/tailwind-preset')],
  content: ['./App.tsx', './src/**/*.{ts,tsx}'],
};
