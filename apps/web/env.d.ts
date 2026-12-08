/**
 * 클라이언트에 노출되는 환경변수. Vite 는 `VITE_` 접두사가 붙은 것만 번들에 넣는다.
 * 여기 적지 않으면 `import.meta.env.X` 가 `any` 로 새어 나간다.
 */
interface ImportMetaEnv {
  /** 백엔드 API base. 없으면 `/api` */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
