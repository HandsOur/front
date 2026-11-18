# 이 폴더는 의도적으로 비어 있습니다

Next.js 는 `src/pages` 를 **Pages Router** 로 오인합니다.
이 프로젝트의 `src/pages` 는 FSD 의 **Pages 레이어**(화면 조립)이지 라우팅이 아닙니다.

루트에 이 더미 `pages/` 가 있으면 Next 가 Pages Router 를 여기로 해석하고
`src/pages` 를 건드리지 않습니다. **지우지 마세요.**

라우팅은 전부 `app/` (App Router) 입니다.
