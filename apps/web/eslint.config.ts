import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import pluginReact from 'eslint-plugin-react';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  {
    // routeTree.gen.ts 는 TanStack Router 가 라우트를 바꿀 때마다 다시 쓴다. 고쳐도 되돌아가므로 린트 대상이 아니다.
    ignores: ['node_modules/**', 'public/**', 'dist/**', '.tanstack/**', 'app/routeTree.gen.ts'],
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    extends: ['js/recommended'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      js,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          args: 'none',
        },
      ],
      'no-unused-vars': 'off',
      'no-undef': 'error',
      'no-console': ['error', { allow: ['warn', 'error', 'info'] }],
      'comma-dangle': 'off',
      quotes: ['error', 'single', { avoidEscape: true, allowTemplateLiterals: true }],
      semi: 'warn',
    },
  },
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    files: ['**/*.{jsx,tsx}'],
    ...pluginReact.configs.flat.recommended,
    // 없으면 플러그인이 매번 "React version not specified" 를 띄운다.
    // 'detect' 를 쓰지 않는 이유 — 모노레포에서 react 가 호이스팅된 위치를 못 찾으면
    // 조용히 최신으로 가정해, 실제로 쓰는 버전과 다른 규칙이 돈다.
    settings: { react: { version: '19.3' } },
    rules: {
      ...pluginReact.configs.flat.recommended.rules,
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
    },
  },
  // 접근성 정적 검사. 대비 같은 시각 규칙은 못 잡는다 — 그건 프리셋 토큰이 고정한다.
  {
    files: ['**/*.{jsx,tsx}'],
    ...jsxA11y.flatConfigs.recommended,
  },
  // FSD 의존 방향 강제. 규칙 설명은 문서가 아니라 **여기가 단일 출처다.**
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      // 없으면 `@/…` 별칭이 미해석(isUnknown)으로 빠져 규칙이 조용히 통과한다.
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
      },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'pages', pattern: 'src/pages/*', capture: ['slice'] },
        { type: 'widgets', pattern: 'src/widgets/*', capture: ['slice'] },
        { type: 'features', pattern: 'src/features/*', capture: ['slice'] },
        { type: 'entities', pattern: 'src/entities/*', capture: ['slice'] },
        { type: 'shared', pattern: 'src/shared' },
      ],
    },
    rules: {
      // 빼면 no-unknown-* 가 preset 기본값으로 되살아나 에러가 쏟아진다.
      ...boundaries.configs.recommended.rules,
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message: 'FSD 의존 방향 위반: {{from.type}} → {{to.type}}',
          policies: [
            // ① 하위 레이어만 import (app → pages → widgets → features → entities → shared)
            {
              from: { element: { type: 'app' } },
              allow: {
                to: { element: { types: { anyOf: ['app', 'pages', 'widgets', 'features', 'entities', 'shared'] } } },
              },
            },
            {
              from: { element: { type: 'pages' } },
              allow: { to: { element: { types: { anyOf: ['widgets', 'features', 'entities', 'shared'] } } } },
            },
            {
              from: { element: { type: 'widgets' } },
              allow: { to: { element: { types: { anyOf: ['features', 'entities', 'shared'] } } } },
            },
            {
              from: { element: { type: 'features' } },
              allow: { to: { element: { types: { anyOf: ['entities', 'shared'] } } } },
            },
            {
              from: { element: { type: 'entities' } },
              allow: { to: { element: { type: 'shared' } } },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { type: 'shared' } } },
            },
            // ② 같은 레이어는 자기 슬라이스만 — slice 가 일치할 때만 허용(형제는 차단)
            {
              from: { element: { type: 'pages' } },
              allow: { to: { element: { type: 'pages', captured: { slice: '{{from.slice}}' } } } },
            },
            {
              from: { element: { type: 'widgets' } },
              allow: { to: { element: { type: 'widgets', captured: { slice: '{{from.slice}}' } } } },
            },
            {
              from: { element: { type: 'features' } },
              allow: { to: { element: { type: 'features', captured: { slice: '{{from.slice}}' } } } },
            },
            {
              from: { element: { type: 'entities' } },
              allow: { to: { element: { type: 'entities', captured: { slice: '{{from.slice}}' } } } },
            },
          ],
        },
      ],
    },
  },
]);
