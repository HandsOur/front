import { TabScreen } from '@/widgets/TabScreen';

import { Text } from '@/shared/ui/Text';

/**
 * 사전 탭 (Figma `01 사전 홈`).
 *
 * 이번 세팅 범위는 **디자인 시스템까지**라 화면은 아직 비어 있다.
 * 화면 구현은 `src/pages/dictionary/` 슬라이스에 들어오고, 이 파일은 그걸 re-export 만 한다.
 */
const DictionaryPage = () => (
  <TabScreen current="dictionary">
    <div className="px-s-50 pt-s-50">
      <Text as="h1" variant="screenTitle" tone="strong">
        오늘은 어떤 표현을
        <br />
        배워볼까요?
      </Text>
      <Text variant="meta" tone="muted" className="pt-s-20">
        한국수어 단어사전
      </Text>
    </div>
  </TabScreen>
);

export default DictionaryPage;
