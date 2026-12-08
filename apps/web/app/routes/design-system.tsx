import { createFileRoute } from '@tanstack/react-router';
import { Camera, Heart, Search } from 'lucide-react';

import { palette } from '@hands-our/config/tailwind-preset';

import { AppBar } from '@/shared/ui/AppBar';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Chip } from '@/shared/ui/Chip';
import { EmptyState } from '@/shared/ui/EmptyState';
import { IconCircle } from '@/shared/ui/IconCircle';
import { Logo } from '@/shared/ui/Logo';
import { SearchField } from '@/shared/ui/SearchField';
import { Skeleton } from '@/shared/ui/Skeleton';
import { Spinner } from '@/shared/ui/Spinner';
import { Text } from '@/shared/ui/Text';

/**
 * 디자인 시스템 미리보기.
 *
 * 토큰과 컴포넌트가 실제로 어떻게 보이는지 한 화면에서 확인하는 용도다.
 * **제품 화면이 아니다** — 라우팅에서 탭 밖에 두었고, 링크로 이어지지 않는다.
 */
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-s-30 border-t border-border px-s-50 py-s-60">
    <Text variant="sectionTitle" tone="muted">
      {title}
    </Text>
    {children}
  </section>
);

const Swatches = ({ name, scale }: { name: string; scale: Record<string, string> }) => (
  <div className="flex flex-col gap-s-10">
    <Text variant="label" tone="muted">
      {name}
    </Text>
    <div className="flex">
      {Object.entries(scale).map(([step, value]) => (
        <div key={step} className="flex-1" title={`${name}-${step} ${value}`}>
          <div className="h-10" style={{ backgroundColor: value }} />
          <div className="pt-s-10 text-center text-50 text-text-muted">{step}</div>
        </div>
      ))}
    </div>
  </div>
);

const DesignSystemPage = () => (
  <div className="mx-auto w-full max-w-[560px] pb-s-100">
    <AppBar title="디자인 시스템" />

    <Section title="마크">
      <div className="flex items-end gap-s-40">
        <Logo withPlate className="size-24 rounded-[22.5%] shadow-sm" />
        <Logo withPlate className="size-16 rounded-[22.5%] shadow-sm" />
        <Logo withPlate className="size-8 rounded-[22.5%] shadow-sm" />
        <Logo className="size-8" />
      </div>
      <Text variant="caption" tone="muted">
        잔상 red-100 · red-300 / 본 획 primary-500 / 기점 red-700. 바탕은 흰색입니다 — 틴트 위에서는 잔상이 먹힙니다.
      </Text>
    </Section>

    <Section title="타이포그래피">
      <Text variant="screenTitle" tone="strong">
        화면 큰 제목 24
      </Text>
      <Text variant="signName" tone="strong">
        수어 표현명 28
      </Text>
      <Text variant="sectionTitle">섹션 제목 16</Text>
      <Text variant="description">
        수어 설명 18 / 줄 높이 160. 오른손을 펴서 손끝을 이마 옆에 댔다가 앞으로 가볍게 내립니다. 처음 만나는 사람에게
        하는 인사와 일상적인 인사에 모두 사용합니다.
      </Text>
      <Text variant="body">일반 본문 16 / 줄 높이 160.</Text>
      <Text variant="meta" tone="muted">
        메타 정보 14 — muted 지만 14px 이하라 grayscale-700(9.44:1)로 보상됩니다
      </Text>
      <Text variant="body" tone="muted">
        본문 16 muted — 16px 이상이라 grayscale-600(5.25:1) 그대로입니다. 계층을 지키기 위해서입니다.
      </Text>
      <Text variant="label" tone="muted">
        칩 · 탭 라벨 12 — 읽는 문장에는 쓰지 않습니다
      </Text>
      <Text variant="caption" tone="warning">
        주의 문구 14 — 동작 유사도 점수입니다. 수어 실력을 판정하지 않습니다.
      </Text>
      <Text variant="score" tone="brand">
        86
      </Text>
    </Section>

    <Section title="버튼">
      <div className="flex gap-s-30">
        <Button variant="filled" className="flex-1">
          <Camera aria-hidden className="size-5" />
          따라하기
        </Button>
        <Button variant="outline" className="flex-1">
          <Heart aria-hidden className="size-5" />
          즐겨찾기
        </Button>
      </div>
      <div className="flex gap-s-30">
        <Button variant="ghost" size="sm">
          약한 행동
        </Button>
        <Button variant="destructive" size="sm">
          삭제
        </Button>
        <Button isLoading size="sm">
          저장
        </Button>
        <Button disabled size="sm">
          비활성
        </Button>
      </div>
      <Text variant="caption" tone="muted">
        채움 버튼은 primary-700 입니다. primary-500 위에는 글자를 올리지 않습니다 (흰 글자와 2.9:1).
      </Text>
    </Section>

    <Section title="입력 · 칩">
      <SearchField placeholder="표현이나 키워드 검색" />
      <div className="flex flex-wrap gap-s-20">
        <Chip>인사 · 기본</Chip>
        <Chip selected>선택됨</Chip>
        <Chip variant="tint">검토 완료</Chip>
        <Chip variant="outline">외곽선</Chip>
        <Chip variant="outline" selected>
          외곽선 선택
        </Chip>
      </div>
    </Section>

    <Section title="면 · 아이콘">
      <div className="grid grid-cols-2 gap-s-30">
        <Card className="flex items-center gap-s-30">
          <IconCircle>
            <Search className="size-5" />
          </IconCircle>
          <div>
            <Text variant="sectionTitle">인사 · 기본</Text>
            <Text variant="meta" tone="muted">
              12개
            </Text>
          </div>
        </Card>
        <Card className="flex items-center gap-s-30">
          <IconCircle size="lg">
            <Heart className="size-6" />
          </IconCircle>
          <Text variant="meta" tone="muted">
            lg
          </Text>
        </Card>
      </div>
    </Section>

    <Section title="로딩 · 빈 상태">
      <div className="flex flex-col gap-s-20">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-2/3" />
      </div>
      <Spinner />
      <EmptyState
        icon={<Search className="size-6" />}
        title="검색 결과가 없어요"
        description="다른 키워드로 찾아보세요."
      />
    </Section>

    <Section title="팔레트">
      <Swatches name="primary" scale={palette.primary} />
      <Swatches name="grayscale" scale={palette.grayscale} />
      <Swatches name="red" scale={palette.red} />
      <Swatches name="scarletRed" scale={palette.scarletRed} />
      <Swatches name="systemRed" scale={palette.systemRed} />
    </Section>
  </div>
);

export const Route = createFileRoute('/design-system')({
  component: DesignSystemPage,
});
