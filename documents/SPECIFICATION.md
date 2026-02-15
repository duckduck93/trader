# TradingView Clone - 기술적 요구사항 정의서

> **문서 버전:** 1.0
> **작성일:** 2026-02-14
> **기반 문서:** REQUIREMENTS.md (비즈니스 정의서 v1.0)
> **목적:** 비즈니스 요구사항을 구현하기 위한 기술 아키텍처, 데이터 모델, API 설계, 컴포넌트 구조를 정의한다.

---

## 목차

1. [기술 스택](#1-기술-스택)
2. [시스템 아키텍처](#2-시스템-아키텍처)
3. [프론트엔드 아키텍처](#3-프론트엔드-아키텍처)
4. [차트 엔진](#4-차트-엔진)
5. [드로잉 시스템](#5-드로잉-시스템)
6. [기술적 분석 지표 엔진](#6-기술적-분석-지표-엔진)
7. [스크립트 엔진 (Pine Script)](#7-스크립트-엔진-pine-script)
8. [백엔드 아키텍처](#8-백엔드-아키텍처)
9. [데이터 모델](#9-데이터-모델)
10. [API 설계](#10-api-설계)
11. [실시간 데이터 파이프라인](#11-실시간-데이터-파이프라인)
12. [알림 시스템](#12-알림-시스템)
13. [트레이딩 통합](#13-트레이딩-통합)
14. [소셜 & 커뮤니티](#14-소셜--커뮤니티)
15. [인증 & 인가](#15-인증--인가)
16. [성능 요구사항](#16-성능-요구사항)
17. [인프라 & 배포](#17-인프라--배포)
18. [보안](#18-보안)
19. [테스트 전략](#19-테스트-전략)
20. [Phase별 구현 범위](#20-phase별-구현-범위)

---

## 1. 기술 스택

### 1.1 프론트엔드

| 계층 | 기술 | 선정 사유 |
|------|------|-----------|
| **언어** | TypeScript 5.x | 타입 안전성, 대규모 코드베이스 유지보수성 |
| **빌드 도구** | Vite 5.x | HMR 성능, ESM 네이티브 지원 |
| **UI 프레임워크** | React 19 | 컴포넌트 기반 UI, 생태계, Server Components |
| **상태 관리** | Zustand | 경량, TypeScript 친화적, 차트 상태에 적합한 성능 |
| **차트 렌더링** | HTML5 Canvas + WebGL2 | 60fps 실시간 렌더링, GPU 가속 |
| **스타일링** | Tailwind CSS 4 + CSS Modules | 유틸리티 기반 빠른 개발 + 컴포넌트 격리 |
| **라우팅** | React Router 7 | SPA 라우팅 |
| **HTTP 클라이언트** | ky | 경량, TypeScript 지원, retry/hook 내장 |
| **WebSocket** | 네이티브 WebSocket + 커스텀 재연결 래퍼 | 실시간 데이터 수신 |
| **Web Worker** | Comlink | 지표 계산 오프로딩, 메인 스레드 블로킹 방지 |
| **테스트** | Vitest + Playwright | 단위/통합/E2E 테스트 |

### 1.2 백엔드

| 계층 | 기술 | 선정 사유 |
|------|------|-----------|
| **언어** | TypeScript (Node.js 22 LTS) | 프론트엔드와 타입 공유, 풀스택 일관성 |
| **프레임워크** | Fastify 5 | 고성능 HTTP, 스키마 기반 검증, 플러그인 아키텍처 |
| **ORM** | Drizzle ORM | TypeScript 네이티브, SQL-first, 경량 |
| **실시간 통신** | WebSocket (ws 라이브러리) | 가격 스트리밍, 알림, 채팅 |
| **작업 큐** | BullMQ (Redis) | 알림 발송, 백테스팅, 비동기 작업 |
| **캐싱** | Redis 7 | 세션, 가격 캐시, 실시간 데이터 버퍼 |
| **검색** | Meilisearch | 심볼 검색, 아이디어 검색 (경량, 셀프 호스팅) |

### 1.3 데이터베이스

| 용도 | 기술 | 선정 사유 |
|------|------|-----------|
| **주 데이터베이스** | PostgreSQL 16 | 관계형 데이터, JSON 지원, 확장성 |
| **시계열 데이터** | TimescaleDB (PostgreSQL 확장) | OHLCV 시계열 데이터 최적화, 압축, 자동 파티셔닝 |
| **캐시/실시간** | Redis 7 | 실시간 가격, 세션, 퍼브-섭 |
| **객체 스토리지** | S3 호환 (MinIO / AWS S3) | 차트 스냅샷, 사용자 아바타, 스크립트 |

### 1.4 인프라

| 계층 | 기술 | 선정 사유 |
|------|------|-----------|
| **컨테이너** | Docker + Docker Compose | 로컬 개발 환경 통일 |
| **오케스트레이션** | Kubernetes (EKS/GKE) | 프로덕션 확장, 롤링 배포 |
| **CI/CD** | GitHub Actions | 코드와 파이프라인 통합 |
| **CDN** | CloudFront / Cloudflare | 정적 자산 배포, 글로벌 지연 시간 최소화 |
| **모니터링** | Prometheus + Grafana | 메트릭 수집 및 시각화 |
| **로깅** | Pino + Loki | 구조화 로깅, 중앙 집약 |
| **에러 트래킹** | Sentry | 프론트엔드/백엔드 에러 추적 |

---

## 2. 시스템 아키텍처

### 2.1 전체 아키텍처 개요

```
┌─────────────────────────────────────────────────────────────────────┐
│                         클라이언트 계층                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐    │
│  │ Web App  │  │ Desktop  │  │ Mobile   │  │ Embeddable       │    │
│  │ (React)  │  │ (Electron│  │ (React   │  │ Widgets          │    │
│  │          │  │  /Tauri) │  │  Native) │  │ (Lightweight     │    │
│  │          │  │          │  │          │  │  Charts)         │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────────────┘    │
│       └──────────────┴──────────────┴──────────────┘                 │
│                              │                                      │
└──────────────────────────────┼──────────────────────────────────────┘
                               │ HTTPS / WSS
┌──────────────────────────────┼──────────────────────────────────────┐
│                         CDN / Load Balancer                         │
│                    (CloudFront / Cloudflare)                         │
└──────────────────────────────┼──────────────────────────────────────┘
                               │
┌──────────────────────────────┼──────────────────────────────────────┐
│                         API Gateway 계층                             │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                    API Gateway (Kong / Nginx)                │    │
│  │         Rate Limiting, Auth, Routing, CORS                  │    │
│  └──────────────┬──────────────┬──────────────┬────────────────┘    │
└─────────────────┼──────────────┼──────────────┼────────────────────┘
                  │              │              │
┌─────────────────┼──────────────┼──────────────┼────────────────────┐
│            마이크로서비스 계층                                        │
│  ┌──────────────┴──┐ ┌────────┴────────┐ ┌───┴──────────────┐      │
│  │  Chart Service  │ │  Market Data    │ │  User Service    │      │
│  │  - 레이아웃 관리  │ │  Service        │ │  - 인증/인가      │      │
│  │  - 드로잉 저장   │ │  - 가격 스트리밍  │ │  - 프로필 관리    │      │
│  │  - 템플릿 관리   │ │  - 히스토리컬    │ │  - 구독 관리      │      │
│  └────────────────┘ │  - 심볼 메타     │ └──────────────────┘      │
│  ┌────────────────┐ └─────────────────┘ ┌──────────────────┐      │
│  │  Alert Service │ ┌─────────────────┐ │  Social Service  │      │
│  │  - 조건 평가    │ │  Trading Service│ │  - 아이디어       │      │
│  │  - 알림 발송    │ │  - 브로커 연동   │ │  - 팔로우/좋아요  │      │
│  │  - 웹훅 관리    │ │  - 주문 관리    │ │  - 채팅          │      │
│  └────────────────┘ │  - 페이퍼 트레이딩│ └──────────────────┘      │
│  ┌────────────────┐ └─────────────────┘ ┌──────────────────┐      │
│  │ Screener Svc   │ ┌─────────────────┐ │  Script Engine   │      │
│  │  - 필터 처리    │ │  News Service   │ │  - Pine 컴파일러  │      │
│  │  - 실시간 스캔  │ │  - 뉴스 집계     │ │  - 백테스팅 실행  │      │
│  │  - 정렬/페이징  │ │  - 경제 캘린더   │ │  - 샌드박스       │      │
│  └────────────────┘ └─────────────────┘ └──────────────────┘      │
└───────────────────────────────────────────────────────────────────┘
                  │              │              │
┌─────────────────┼──────────────┼──────────────┼────────────────────┐
│            데이터 계층                                               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐              │
│  │PostgreSQL│ │Timescale │ │  Redis   │ │   S3     │              │
│  │  (주 DB) │ │   DB     │ │ (캐시/   │ │ (객체    │              │
│  │          │ │ (시계열) │ │  Pub/Sub)│ │  스토리지)│              │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘              │
└───────────────────────────────────────────────────────────────────┘
                               │
┌──────────────────────────────┼──────────────────────────────────────┐
│          외부 데이터 소스 계층                                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐              │
│  │거래소 API │ │데이터 벤더│ │ 뉴스 피드 │ │브로커 API │              │
│  │(Binance, │ │(Polygon, │ │(Benzinga │ │(IBKR,    │              │
│  │ Coinbase)│ │ Twelve   │ │ 등)      │ │ Alpaca)  │              │
│  │          │ │ Data 등) │ │          │ │          │              │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘              │
└───────────────────────────────────────────────────────────────────┘
```

### 2.2 서비스 간 통신

| 통신 유형 | 프로토콜 | 용도 |
|----------|---------|------|
| 동기 요청 | HTTP/2 (REST) | CRUD 작업, 서비스 간 API 호출 |
| 실시간 스트리밍 | WebSocket | 가격 데이터, 알림, 채팅, 차트 동기화 |
| 비동기 이벤트 | Redis Pub/Sub | 서비스 간 이벤트 전파 (가격 업데이트, 알림 트리거) |
| 작업 큐 | BullMQ (Redis) | 백테스팅 실행, 이메일/SMS 발송, 스크리너 스캔 |

### 2.3 모놀리스 → 마이크로서비스 전환 전략

초기에는 **모듈러 모놀리스**로 시작하여, 트래픽 증가에 따라 서비스를 분리한다.

```
Phase 1-2: 모듈러 모놀리스 (단일 Fastify 앱, 모듈별 경계 분리)
Phase 3-4: 핵심 서비스 분리 (Market Data, Alert 독립 배포)
Phase 5:   완전 마이크로서비스 (서비스별 독립 배포 및 스케일링)
```

---

## 3. 프론트엔드 아키텍처

### 3.1 디렉토리 구조

```
src/
├── app/                        # 앱 진입점, 라우팅, 전역 프로바이더
│   ├── App.tsx
│   ├── router.tsx
│   └── providers/
├── core/                       # 핵심 비즈니스 로직 (프레임워크 독립)
│   ├── chart-engine/           # 차트 렌더링 엔진
│   │   ├── renderers/          # Canvas/WebGL 렌더러
│   │   ├── scales/             # 가격/시간 스케일
│   │   ├── series/             # 시리즈 타입 (캔들, 라인 등)
│   │   ├── crosshair/          # 크로스헤어
│   │   └── viewport/           # 뷰포트 관리
│   ├── drawing-engine/         # 드로잉 도구 엔진
│   │   ├── tools/              # 각 도구 구현체
│   │   ├── interactions/       # 마우스/터치 인터랙션
│   │   └── serialization/      # 드로잉 직렬화/역직렬화
│   ├── indicators/             # 기술 지표 계산 엔진
│   │   ├── trend/              # 추세 지표
│   │   ├── momentum/           # 모멘텀 지표
│   │   ├── volatility/         # 변동성 지표
│   │   ├── volume/             # 볼륨 지표
│   │   └── workers/            # Web Worker 지표 계산
│   ├── script-engine/          # Pine Script 인터프리터
│   │   ├── lexer/
│   │   ├── parser/
│   │   ├── compiler/
│   │   ├── runtime/
│   │   └── stdlib/             # 내장 함수 라이브러리
│   └── trading/                # 트레이딩 로직
│       ├── order-manager/
│       ├── paper-trading/
│       └── broker-adapters/
├── features/                   # 기능별 모듈 (Vertical Slice)
│   ├── chart/                  # 차트 UI
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── stores/
│   │   └── types.ts
│   ├── watchlist/              # 워치리스트
│   ├── screener/               # 스크리너
│   ├── alerts/                 # 알림
│   ├── social/                 # 소셜/커뮤니티
│   ├── news/                   # 뉴스/캘린더
│   ├── trading/                # 트레이딩 UI
│   ├── heatmap/                # 히트맵
│   ├── replay/                 # 바 리플레이
│   └── settings/               # 설정
├── shared/                     # 공유 유틸리티 & 컴포넌트
│   ├── ui/                     # 공통 UI 컴포넌트 (Button, Modal, Dropdown 등)
│   ├── hooks/                  # 공통 훅
│   ├── utils/                  # 유틸리티 함수
│   ├── types/                  # 공유 타입 정의
│   └── api/                    # API 클라이언트
├── workers/                    # Web Worker 엔트리포인트
│   ├── indicator.worker.ts
│   ├── script.worker.ts
│   └── data-processor.worker.ts
└── assets/                     # 정적 자산
```

### 3.2 상태 관리 설계

```typescript
// 차트 상태 - 고빈도 업데이트, 성능 최적화 필요
interface ChartStore {
  // 뷰포트 상태
  viewport: {
    timeRange: { start: number; end: number };
    priceRange: { min: number; max: number };
    scale: 'linear' | 'log' | 'percent' | 'index100';
  };

  // 시리즈 데이터 (정규화된 OHLCV)
  series: Map<string, SeriesData>;

  // 활성 지표
  indicators: IndicatorInstance[];

  // 드로잉 객체
  drawings: Drawing[];

  // 차트 설정
  settings: ChartSettings;
}

// 글로벌 앱 상태 - 저빈도 업데이트
interface AppStore {
  // 현재 심볼
  activeSymbol: SymbolInfo;

  // 타임프레임
  timeframe: Timeframe;

  // 레이아웃
  layout: LayoutConfig;

  // 사용자 설정
  userPreferences: UserPreferences;

  // 테마
  theme: 'dark' | 'light';
}

// 실시간 시세 상태 - 별도 스토어 (초고빈도 업데이트)
interface TickStore {
  prices: Map<string, TickData>;     // symbol → 최신 틱
  subscribe: (symbol: string) => void;
  unsubscribe: (symbol: string) => void;
}

// 워치리스트 상태
interface WatchlistStore {
  lists: Watchlist[];
  activeListId: string;
}
```

### 3.3 렌더링 파이프라인

```
데이터 입력 → 정규화 → 스케일 변환 → 렌더링 → 합성

┌─────────┐   ┌──────────┐   ┌───────────┐   ┌──────────────┐
│ Raw Data│──▶│Normalizer│──▶│ Scale     │──▶│ Renderer     │
│ (OHLCV) │   │          │   │ Transform │   │ (Canvas/     │
│         │   │          │   │           │   │  WebGL)      │
└─────────┘   └──────────┘   └───────────┘   └──────┬───────┘
                                                      │
                                              ┌───────▼───────┐
                                              │  Compositor    │
                                              │  (레이어 합성)  │
                                              │  - 배경 그리드  │
                                              │  - 시리즈      │
                                              │  - 드로잉      │
                                              │  - 지표 패인   │
                                              │  - 크로스헤어   │
                                              │  - UI 오버레이 │
                                              └───────────────┘
```

**렌더링 레이어 구조:**

| 레이어 (z-order) | 렌더링 대상 | Canvas 유형 |
|-----------------|-----------|------------|
| L0 - 배경 | 배경색, 그리드, 세션 구분선 | OffscreenCanvas (정적, 변경 시만 재렌더) |
| L1 - 시리즈 | 캔들스틱, 라인, 바 등 | OffscreenCanvas (데이터 변경 시 재렌더) |
| L2 - 지표 오버레이 | 이동평균, 볼린저 밴드 등 | OffscreenCanvas (데이터 변경 시 재렌더) |
| L3 - 드로잉 | 추세선, 피보나치 등 | OffscreenCanvas (편집 시 재렌더) |
| L4 - 인터랙션 | 크로스헤어, 호버 하이라이트 | 메인 Canvas (매 프레임) |
| L5 - UI 오버레이 | 가격 라벨, 시간 라벨, 워터마크 | 메인 Canvas (매 프레임) |

### 3.4 이벤트 시스템

```typescript
// 차트 이벤트 버스
type ChartEvent =
  | { type: 'viewport:pan'; dx: number; dy: number }
  | { type: 'viewport:zoom'; factor: number; center: Point }
  | { type: 'crosshair:move'; position: Point }
  | { type: 'drawing:start'; tool: DrawingToolType }
  | { type: 'drawing:update'; points: Point[] }
  | { type: 'drawing:complete'; drawing: Drawing }
  | { type: 'series:update'; data: OHLCVBar[] }
  | { type: 'indicator:add'; indicator: IndicatorConfig }
  | { type: 'indicator:remove'; id: string }
  | { type: 'timeframe:change'; timeframe: Timeframe }
  | { type: 'symbol:change'; symbol: string };
```

---

## 4. 차트 엔진

### 4.1 코어 아키텍처

```typescript
// 차트 엔진 인터페이스
interface IChartEngine {
  // 초기화
  init(container: HTMLElement, options: ChartOptions): void;
  destroy(): void;

  // 데이터
  setData(data: OHLCVBar[]): void;
  appendData(bars: OHLCVBar[]): void;
  updateLastBar(bar: OHLCVBar): void;

  // 시리즈
  setSeriesType(type: SeriesType): void;

  // 뷰포트
  setVisibleRange(range: TimeRange): void;
  fitContent(): void;
  scrollTo(timestamp: number): void;

  // 스케일
  setScaleMode(mode: ScaleMode): void;

  // 크로스헤어
  setCrosshairMode(mode: CrosshairMode): void;

  // 이벤트
  on<T extends ChartEvent>(type: T['type'], handler: (event: T) => void): void;
  off<T extends ChartEvent>(type: T['type'], handler: (event: T) => void): void;
}
```

### 4.2 시리즈 렌더러

각 차트 유형에 대한 렌더러를 구현한다.

| 우선순위 | 시리즈 렌더러 | 렌더링 방식 |
|---------|------------|-----------|
| P1 | `CandlestickRenderer` | Canvas 2D - 사각형(바디) + 선(위크) |
| P1 | `LineRenderer` | Canvas 2D - Path2D |
| P1 | `AreaRenderer` | Canvas 2D - Path2D + 그라데이션 fill |
| P1 | `BarRenderer` (OHLC) | Canvas 2D - 수평/수직 선 조합 |
| P2 | `HollowCandlestickRenderer` | Canvas 2D - 스트로크/필 분기 |
| P2 | `BaselineRenderer` | Canvas 2D - 기준선 기준 상/하 색상 분리 |
| P2 | `ColumnsRenderer` | Canvas 2D - 직사각형 |
| P2 | `HeikinAshiRenderer` | 캔들스틱 + 데이터 변환 (HA 수식 적용) |
| P3 | `RenkoRenderer` | 가격 기반 벽돌 렌더링 |
| P3 | `KagiRenderer` | 전환점 기반 선 렌더링 |
| P3 | `PointAndFigureRenderer` | X/O 열 렌더링 |
| P4 | `VolumeFootprintRenderer` | WebGL2 - 캔들 내부 볼륨 히트맵 |

### 4.3 스케일 시스템

```typescript
// 시간 축 (X축)
interface TimeScale {
  // 타임스탬프 → 픽셀 좌표
  timeToX(timestamp: number): number;
  // 픽셀 → 타임스탬프
  xToTime(x: number): number;
  // 보이는 바 범위
  visibleBars(): { from: number; to: number };
  // 바 간격 (픽셀)
  barSpacing: number;
  // 스크롤 오프셋
  scrollOffset: number;
}

// 가격 축 (Y축)
interface PriceScale {
  // 가격 → 픽셀 좌표
  priceToY(price: number): number;
  // 픽셀 → 가격
  yToPrice(y: number): number;
  // 스케일 모드
  mode: 'linear' | 'log' | 'percent' | 'index100';
  // 자동 스케일
  autoScale: boolean;
  // 반전
  inverted: boolean;
}
```

### 4.4 타임프레임 관리

```typescript
type TimeframeUnit = 'tick' | 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month';

interface Timeframe {
  value: number;       // 예: 5
  unit: TimeframeUnit; // 예: 'minute' → 5분봉
}

// 지원 타임프레임 목록
const TIMEFRAMES: Timeframe[] = [
  // 초 (Plus 이상)
  { value: 1, unit: 'second' },
  { value: 5, unit: 'second' },
  { value: 15, unit: 'second' },
  { value: 30, unit: 'second' },
  // 분
  { value: 1, unit: 'minute' },
  { value: 3, unit: 'minute' },
  { value: 5, unit: 'minute' },
  { value: 15, unit: 'minute' },
  { value: 30, unit: 'minute' },
  { value: 45, unit: 'minute' },
  // 시간
  { value: 1, unit: 'hour' },
  { value: 2, unit: 'hour' },
  { value: 4, unit: 'hour' },
  // 일/주/월
  { value: 1, unit: 'day' },
  { value: 1, unit: 'week' },
  { value: 1, unit: 'month' },
];
```

### 4.5 뷰포트 & 인터랙션

| 인터랙션 | 동작 |
|---------|------|
| 마우스 드래그 (좌클릭) | 차트 수평 스크롤 (패닝) |
| 마우스 휠 | 시간축 줌 인/아웃 (커서 위치 기준) |
| 마우스 드래그 (가격축 영역) | 가격축 수직 줌 |
| 마우스 드래그 (시간축 영역) | 시간축 수평 줌 |
| 더블 클릭 (가격축) | 자동 스케일 복원 |
| Ctrl + 마우스 휠 | 가격축 줌 |
| 핀치 줌 (터치) | 양방향 줌 |
| 터치 드래그 | 패닝 |

---

## 5. 드로잉 시스템

### 5.1 드로잉 도구 클래스 계층

```typescript
// 기본 드로잉 인터페이스
interface IDrawing {
  id: string;
  type: DrawingType;
  points: ChartPoint[];       // 앵커 포인트 (시간+가격 좌표)
  style: DrawingStyle;
  visible: boolean;
  locked: boolean;
  timeframeVisibility: Timeframe[] | 'all';

  // 렌더링
  render(ctx: CanvasRenderingContext2D, scale: ScaleContext): void;
  // 히트 테스트
  hitTest(point: Point, tolerance: number): HitTestResult | null;
  // 직렬화
  serialize(): SerializedDrawing;
}

// 드로잉 도구 유형 (Phase별)
type DrawingType =
  // Phase 1 - 기본 도구
  | 'trend-line' | 'horizontal-line' | 'vertical-line'
  | 'ray' | 'extended-line'
  | 'fibonacci-retracement'
  // Phase 2 - 확장 도구
  | 'parallel-channel' | 'pitchfork'
  | 'fibonacci-extension' | 'fibonacci-channel'
  | 'gann-box' | 'gann-fan'
  | 'rectangle' | 'ellipse' | 'triangle'
  | 'text' | 'callout' | 'price-label'
  | 'long-position' | 'short-position'
  | 'arrow-marker' | 'flag-mark'
  // Phase 3+ - 고급 도구
  | 'abcd-pattern' | 'head-and-shoulders'
  | 'elliott-wave-impulse' | 'elliott-wave-corrective'
  | 'brush' | 'highlighter'
  | 'polyline' | 'info-line';
```

### 5.2 드로잉 인터랙션 상태 머신

```
┌──────┐  도구선택  ┌──────────┐  첫번째클릭  ┌──────────┐
│ Idle │─────────▶│ Ready    │───────────▶│ Drawing  │
│      │◀─────────│          │            │ (포인트   │
└──────┘   ESC    └──────────┘            │  수집중)  │
                                          └────┬─────┘
                                               │ 완료조건 충족
                                          ┌────▼─────┐
                                          │ Complete │
                                          │ (드로잉   │
                                          │  생성)    │
                                          └────┬─────┘
                                               │
                                          ┌────▼─────┐  드래그  ┌──────────┐
                                          │ Selected │────────▶│ Moving/  │
                                          │          │◀────────│ Resizing │
                                          └──────────┘  릴리스  └──────────┘
```

### 5.3 드로잉 데이터 직렬화

```typescript
interface SerializedDrawing {
  id: string;
  type: DrawingType;
  points: { time: number; price: number }[];
  style: {
    lineColor: string;
    lineWidth: number;
    lineStyle: 'solid' | 'dashed' | 'dotted';
    fillColor?: string;
    fillOpacity?: number;
    fontSize?: number;
    fontFamily?: string;
    textContent?: string;
  };
  visible: boolean;
  locked: boolean;
  timeframeVisibility: string[] | 'all';
  createdAt: number;
  updatedAt: number;
}
```

---

## 6. 기술적 분석 지표 엔진

### 6.1 지표 계산 아키텍처

지표 계산은 **Web Worker**에서 수행하여 메인 스레드 블로킹을 방지한다.

```
메인 스레드                          Web Worker
┌──────────┐    postMessage()    ┌──────────────┐
│ 차트 UI   │───────────────────▶│ 지표 계산 엔진 │
│          │◀───────────────────│              │
│          │    결과 반환         │ - 입력 데이터  │
└──────────┘                    │   수신        │
                                │ - 지표 함수    │
                                │   실행        │
                                │ - 결과 배열    │
                                │   반환        │
                                └──────────────┘
```

### 6.2 지표 인터페이스

```typescript
interface IIndicator {
  id: string;
  name: string;
  shortName: string;
  overlay: boolean;           // true: 가격 차트 위, false: 별도 패인
  inputs: IndicatorInput[];   // 사용자 설정 파라미터

  // 계산
  calculate(data: OHLCVBar[], params: Record<string, number | string>): IndicatorOutput;

  // 렌더링 정보
  plots: PlotConfig[];        // 플롯 정의 (라인, 히스토그램, 밴드 등)
}

interface IndicatorInput {
  name: string;
  type: 'integer' | 'float' | 'source' | 'boolean' | 'string';
  defaultValue: number | string | boolean;
  min?: number;
  max?: number;
  options?: string[];         // select 타입용
}

interface IndicatorOutput {
  values: Float64Array[];     // 각 플롯의 값 배열
  labels?: string[];          // 범례 라벨
}

type SourceType = 'close' | 'open' | 'high' | 'low' | 'hl2' | 'hlc3' | 'ohlc4' | 'hlcc4';
```

### 6.3 Phase 1 구현 지표 목록

| 지표 | 분류 | overlay | 핵심 파라미터 |
|------|------|---------|-------------|
| SMA | 추세 | true | period (기본: 20) |
| EMA | 추세 | true | period (기본: 20) |
| RSI | 모멘텀 | false | period (기본: 14) |
| MACD | 모멘텀 | false | fast(12), slow(26), signal(9) |
| Bollinger Bands | 변동성 | true | period(20), stdDev(2) |
| Volume | 볼륨 | false | MA period(20) |
| VWAP | 추세 | true | - |
| Stochastic | 모멘텀 | false | %K(14), %D(3), smooth(3) |
| ATR | 변동성 | false | period(14) |
| Ichimoku Cloud | 추세 | true | conversion(9), base(26), span(52), displacement(26) |

### 6.4 지표 계산 최적화

| 최적화 기법 | 설명 |
|-----------|------|
| **증분 계산** | 새 바 추가 시 전체 재계산 대신 마지막 값만 업데이트 |
| **Float64Array** | 일반 Array 대신 TypedArray 사용으로 메모리/속도 최적화 |
| **캐싱** | 동일 파라미터/데이터 범위의 계산 결과 캐싱 |
| **Web Worker 풀** | navigator.hardwareConcurrency 기반 워커 풀 |
| **배치 계산** | 여러 지표를 하나의 Worker 메시지로 배치 전송 |

---

## 7. 스크립트 엔진 (Pine Script)

### 7.1 언어 처리 파이프라인

```
소스 코드 → Lexer → Parser → AST → Compiler → Bytecode → VM 실행

┌──────┐   ┌──────┐   ┌──────┐   ┌────────┐   ┌────────┐   ┌──────┐
│Source│──▶│Lexer │──▶│Parser│──▶│Compiler│──▶│Bytecode│──▶│  VM  │
│ Code │   │(토큰)│   │(AST) │   │        │   │        │   │(실행)│
└──────┘   └──────┘   └──────┘   └────────┘   └────────┘   └──────┘
```

### 7.2 타입 시스템

```typescript
type PineType =
  | { kind: 'int'; value: number }
  | { kind: 'float'; value: number }
  | { kind: 'bool'; value: boolean }
  | { kind: 'string'; value: string }
  | { kind: 'color'; value: string }
  | { kind: 'na' }                       // 결측치
  | { kind: 'series'; elementType: PineType; values: PineType[] }
  | { kind: 'array'; elementType: PineType; values: PineType[] }
  | { kind: 'line'; value: LineObject }
  | { kind: 'label'; value: LabelObject }
  | { kind: 'box'; value: BoxObject }
  | { kind: 'table'; value: TableObject };
```

### 7.3 실행 모델

```typescript
interface ScriptRuntime {
  // 봉 단위 실행
  executeBar(barIndex: number, ohlcv: OHLCVBar): void;

  // 전역 변수 컨텍스트
  context: {
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    time: number;
    bar_index: number;
  };

  // 출력
  plots: PlotOutput[];
  alerts: AlertCondition[];
  orders: StrategyOrder[];    // strategy 타입 전용
}
```

### 7.4 샌드박스 보안

| 보안 조치 | 설명 |
|----------|------|
| Web Worker 격리 | 스크립트는 전용 Worker에서 실행, DOM 접근 불가 |
| 실행 시간 제한 | 봉당 최대 실행 시간 500ms, 전체 10초 |
| 메모리 제한 | Worker당 최대 512MB |
| API 제한 | 네트워크 요청, 파일 시스템 접근 불가 |
| 루프 제한 | 루프 반복 최대 100,000회 |

### 7.5 백테스팅 엔진

```typescript
interface BacktestEngine {
  // 전략 실행
  run(strategy: CompiledScript, data: OHLCVBar[], config: BacktestConfig): BacktestResult;

  // 설정
  config: {
    initialCapital: number;
    currency: string;
    commission: { type: 'percent' | 'fixed'; value: number };
    slippage: number;
    pyramiding: number;
    defaultQty: { type: 'fixed' | 'percent_of_equity'; value: number };
  };
}

interface BacktestResult {
  // 성과 지표
  netProfit: number;
  grossProfit: number;
  grossLoss: number;
  profitFactor: number;
  maxDrawdown: number;
  maxDrawdownPercent: number;
  sharpeRatio: number;
  sortinoRatio: number;
  winRate: number;
  totalTrades: number;
  avgWin: number;
  avgLoss: number;

  // 거래 내역
  trades: Trade[];

  // 에퀴티 커브
  equityCurve: { time: number; equity: number }[];

  // 드로다운 커브
  drawdownCurve: { time: number; drawdown: number }[];
}
```

---

## 8. 백엔드 아키텍처

### 8.1 모듈 구조 (모듈러 모놀리스)

```
server/
├── src/
│   ├── app.ts                    # Fastify 앱 초기화
│   ├── config/                   # 환경 설정
│   │   ├── env.ts
│   │   └── database.ts
│   ├── modules/                  # 도메인 모듈
│   │   ├── auth/                 # 인증/인가
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.schema.ts
│   │   │   └── auth.types.ts
│   │   ├── market-data/          # 마켓 데이터
│   │   │   ├── market-data.routes.ts
│   │   │   ├── market-data.service.ts
│   │   │   ├── symbol.repository.ts
│   │   │   ├── ohlcv.repository.ts
│   │   │   └── data-feed.adapter.ts
│   │   ├── chart/                # 차트 (레이아웃, 드로잉, 템플릿)
│   │   ├── alert/                # 알림
│   │   ├── watchlist/            # 워치리스트
│   │   ├── screener/             # 스크리너
│   │   ├── social/               # 소셜 (아이디어, 팔로우, 댓글)
│   │   ├── trading/              # 트레이딩 (브로커, 페이퍼)
│   │   ├── news/                 # 뉴스 & 캘린더
│   │   ├── script/               # 스크립트 관리
│   │   ├── subscription/         # 구독/결제
│   │   └── notification/         # 알림 채널 (이메일, 푸시, 웹훅)
│   ├── shared/                   # 공유 인프라
│   │   ├── database/             # DB 연결, 마이그레이션
│   │   ├── redis/                # Redis 클라이언트
│   │   ├── websocket/            # WebSocket 서버
│   │   ├── queue/                # BullMQ 작업 큐
│   │   ├── middleware/           # 공통 미들웨어
│   │   └── errors/               # 에러 핸들링
│   └── workers/                  # 백그라운드 워커
│       ├── alert-evaluator.ts    # 알림 조건 평가
│       ├── screener-scanner.ts   # 스크리너 스캔
│       └── backtest-runner.ts    # 백테스팅 실행
├── drizzle/                      # DB 마이그레이션
└── tests/
```

### 8.2 WebSocket 메시지 프로토콜

```typescript
// 클라이언트 → 서버
type ClientMessage =
  | { type: 'subscribe'; channel: 'price'; symbols: string[] }
  | { type: 'unsubscribe'; channel: 'price'; symbols: string[] }
  | { type: 'subscribe'; channel: 'alert'; alertIds: string[] }
  | { type: 'subscribe'; channel: 'chat'; roomId: string }
  | { type: 'chat:message'; roomId: string; content: string }
  | { type: 'ping' };

// 서버 → 클라이언트
type ServerMessage =
  | { type: 'price:update'; symbol: string; data: TickData }
  | { type: 'price:bar'; symbol: string; timeframe: string; bar: OHLCVBar }
  | { type: 'alert:triggered'; alertId: string; message: string }
  | { type: 'chat:message'; roomId: string; userId: string; content: string; timestamp: number }
  | { type: 'notification'; payload: NotificationPayload }
  | { type: 'pong' }
  | { type: 'error'; code: string; message: string };
```

### 8.3 외부 데이터 피드 어댑터 패턴

```typescript
// 데이터 제공자 어댑터 인터페이스
interface IMarketDataAdapter {
  name: string;
  supportedAssets: AssetClass[];

  // 심볼 검색
  searchSymbols(query: string): Promise<SymbolSearchResult[]>;

  // 심볼 메타데이터
  getSymbolInfo(symbol: string): Promise<SymbolInfo>;

  // 히스토리컬 OHLCV
  getHistoricalBars(
    symbol: string,
    timeframe: Timeframe,
    from: number,
    to: number
  ): Promise<OHLCVBar[]>;

  // 실시간 스트림
  subscribeRealtime(
    symbols: string[],
    onTick: (tick: TickData) => void
  ): () => void; // unsubscribe 함수 반환

  // 연결 상태
  getStatus(): 'connected' | 'disconnected' | 'reconnecting';
}

// 구현 예시: Binance, Polygon.io, Twelve Data 등
```

---

## 9. 데이터 모델

### 9.1 핵심 엔티티

```sql
-- 사용자
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  username      VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name  VARCHAR(100),
  bio           TEXT,
  avatar_url    VARCHAR(500),
  country_code  CHAR(2),
  timezone      VARCHAR(50) DEFAULT 'UTC',
  reputation    INTEGER DEFAULT 0,
  plan          VARCHAR(20) DEFAULT 'basic',  -- basic/essential/plus/premium/ultimate
  plan_expires  TIMESTAMPTZ,
  totp_secret   VARCHAR(64),                  -- 2FA
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 심볼 마스터
CREATE TABLE symbols (
  id            SERIAL PRIMARY KEY,
  symbol        VARCHAR(50) NOT NULL,           -- 예: AAPL, BTCUSDT
  exchange      VARCHAR(30) NOT NULL,           -- 예: NASDAQ, BINANCE
  full_name     VARCHAR(100) NOT NULL,          -- 예: NASDAQ:AAPL
  description   VARCHAR(500),
  asset_class   VARCHAR(20) NOT NULL,           -- stock/crypto/forex/futures/index/bond/etf
  currency      VARCHAR(10) NOT NULL,           -- USD, KRW 등
  sector        VARCHAR(100),
  industry      VARCHAR(100),
  logo_url      VARCHAR(500),
  min_tick      DECIMAL(20, 10),                -- 최소 호가 단위
  session       VARCHAR(100),                   -- 거래 시간 (예: 0930-1600)
  timezone      VARCHAR(50),
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(symbol, exchange)
);
CREATE INDEX idx_symbols_asset_class ON symbols(asset_class);
CREATE INDEX idx_symbols_fullname ON symbols(full_name);

-- OHLCV 시계열 데이터 (TimescaleDB hypertable)
CREATE TABLE ohlcv (
  time       TIMESTAMPTZ NOT NULL,
  symbol_id  INTEGER NOT NULL REFERENCES symbols(id),
  timeframe  VARCHAR(10) NOT NULL,             -- 1m, 5m, 1h, 1d 등
  open       DECIMAL(20, 8) NOT NULL,
  high       DECIMAL(20, 8) NOT NULL,
  low        DECIMAL(20, 8) NOT NULL,
  close      DECIMAL(20, 8) NOT NULL,
  volume     DECIMAL(30, 8) NOT NULL
);
SELECT create_hypertable('ohlcv', 'time');
CREATE INDEX idx_ohlcv_symbol_tf ON ohlcv(symbol_id, timeframe, time DESC);

-- 차트 레이아웃
CREATE TABLE chart_layouts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  config      JSONB NOT NULL,                  -- 전체 레이아웃 설정
  is_default  BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_layouts_user ON chart_layouts(user_id);

-- 드로잉
CREATE TABLE drawings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  symbol      VARCHAR(100) NOT NULL,           -- 심볼 full_name
  type        VARCHAR(50) NOT NULL,
  points      JSONB NOT NULL,                  -- [{time, price}]
  style       JSONB NOT NULL,
  visible     BOOLEAN DEFAULT true,
  locked      BOOLEAN DEFAULT false,
  tf_visibility JSONB DEFAULT '"all"',         -- 타임프레임별 가시성
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_drawings_user_symbol ON drawings(user_id, symbol);

-- 워치리스트
CREATE TABLE watchlists (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  sort_order  INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE watchlist_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  watchlist_id  UUID NOT NULL REFERENCES watchlists(id) ON DELETE CASCADE,
  symbol_id     INTEGER NOT NULL REFERENCES symbols(id),
  sort_order    INTEGER DEFAULT 0,
  color_tag     VARCHAR(7),                    -- hex 색상 코드
  UNIQUE(watchlist_id, symbol_id)
);

-- 알림
CREATE TABLE alerts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  symbol      VARCHAR(100) NOT NULL,
  name        VARCHAR(200),
  condition   JSONB NOT NULL,                  -- 알림 조건 정의
  frequency   VARCHAR(30) NOT NULL,            -- once/once_per_bar/once_per_bar_close/every_time
  channels    JSONB NOT NULL,                  -- [popup, email, webhook, ...]
  webhook_url VARCHAR(500),
  message     TEXT,
  status      VARCHAR(20) DEFAULT 'active',    -- active/triggered/expired/disabled
  expires_at  TIMESTAMPTZ,
  last_triggered_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_alerts_user_status ON alerts(user_id, status);
CREATE INDEX idx_alerts_symbol ON alerts(symbol);

-- 아이디어 (소셜)
CREATE TABLE ideas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  symbol      VARCHAR(100) NOT NULL,
  title       VARCHAR(300) NOT NULL,
  content     TEXT NOT NULL,                   -- Markdown 본문
  idea_type   VARCHAR(20) NOT NULL,            -- long/short/neutral/educational
  chart_snapshot_url VARCHAR(500),
  tags        TEXT[],
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  status      VARCHAR(20) DEFAULT 'published', -- draft/published/archived
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_ideas_user ON ideas(user_id);
CREATE INDEX idx_ideas_symbol ON ideas(symbol);
CREATE INDEX idx_ideas_created ON ideas(created_at DESC);

-- 팔로우
CREATE TABLE follows (
  follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (follower_id, following_id)
);

-- 좋아요
CREATE TABLE idea_likes (
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  idea_id     UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, idea_id)
);

-- 댓글
CREATE TABLE comments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id     UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id   UUID REFERENCES comments(id) ON DELETE CASCADE,
  content     TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_comments_idea ON comments(idea_id);

-- 포트폴리오
CREATE TABLE portfolios (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE portfolio_holdings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portfolio_id  UUID NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
  symbol_id     INTEGER NOT NULL REFERENCES symbols(id),
  quantity      DECIMAL(20, 8) NOT NULL,
  avg_price     DECIMAL(20, 8) NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 스크립트 (Pine Script)
CREATE TABLE scripts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  source_code TEXT NOT NULL,
  script_type VARCHAR(20) NOT NULL,            -- indicator/strategy/library
  version     INTEGER DEFAULT 1,
  visibility  VARCHAR(20) DEFAULT 'private',   -- public/unlisted/invite_only/private
  likes_count INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 페이퍼 트레이딩 계좌
CREATE TABLE paper_accounts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  balance     DECIMAL(20, 2) NOT NULL DEFAULT 100000,
  currency    VARCHAR(10) DEFAULT 'USD',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 페이퍼 트레이딩 주문
CREATE TABLE paper_orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id      UUID NOT NULL REFERENCES paper_accounts(id) ON DELETE CASCADE,
  symbol          VARCHAR(100) NOT NULL,
  side            VARCHAR(10) NOT NULL,        -- buy/sell
  order_type      VARCHAR(20) NOT NULL,        -- market/limit/stop/stop_limit
  quantity        DECIMAL(20, 8) NOT NULL,
  price           DECIMAL(20, 8),              -- limit/stop 가격
  stop_price      DECIMAL(20, 8),              -- stop_limit용
  status          VARCHAR(20) DEFAULT 'pending', -- pending/filled/cancelled/rejected
  filled_price    DECIMAL(20, 8),
  filled_at       TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);
```

### 9.2 Redis 데이터 구조

```
# 실시간 가격 캐시
price:{symbol}              → Hash { last, bid, ask, volume, change, changePercent, time }

# 가격 스트림 구독자 관리
subscribers:price:{symbol}  → Set of connectionId

# 사용자 세션
session:{sessionId}         → Hash { userId, plan, ... }  TTL: 24h

# 알림 조건 인덱스 (심볼별 활성 알림)
alerts:symbol:{symbol}      → Set of alertId

# Rate Limiting
ratelimit:{userId}:{endpoint} → Counter  TTL: 60s

# 스크리너 캐시
screener:cache:{hash}       → JSON  TTL: 30s
```

---

## 10. API 설계

### 10.1 REST API 엔드포인트

#### 인증

| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/v1/auth/register` | 회원가입 |
| POST | `/api/v1/auth/login` | 로그인 (JWT 발급) |
| POST | `/api/v1/auth/refresh` | 토큰 갱신 |
| POST | `/api/v1/auth/logout` | 로그아웃 |
| POST | `/api/v1/auth/2fa/setup` | 2FA 설정 |
| POST | `/api/v1/auth/2fa/verify` | 2FA 인증 |
| POST | `/api/v1/auth/oauth/{provider}` | OAuth 로그인 (google/apple) |

#### 마켓 데이터

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/v1/symbols/search?q={query}` | 심볼 검색 |
| GET | `/api/v1/symbols/{symbol}/info` | 심볼 메타데이터 |
| GET | `/api/v1/symbols/{symbol}/bars?tf={timeframe}&from={ts}&to={ts}` | OHLCV 데이터 |
| GET | `/api/v1/symbols/{symbol}/quote` | 현재 시세 |
| GET | `/api/v1/symbols/{symbol}/fundamentals` | 펀더멘털 데이터 |

#### 차트

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/v1/charts/layouts` | 레이아웃 목록 |
| POST | `/api/v1/charts/layouts` | 레이아웃 생성 |
| PUT | `/api/v1/charts/layouts/{id}` | 레이아웃 업데이트 |
| DELETE | `/api/v1/charts/layouts/{id}` | 레이아웃 삭제 |
| GET | `/api/v1/charts/drawings?symbol={symbol}` | 드로잉 조회 |
| POST | `/api/v1/charts/drawings` | 드로잉 저장 |
| PUT | `/api/v1/charts/drawings/{id}` | 드로잉 업데이트 |
| DELETE | `/api/v1/charts/drawings/{id}` | 드로잉 삭제 |
| POST | `/api/v1/charts/snapshot` | 차트 스냅샷 저장 |

#### 워치리스트

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/v1/watchlists` | 워치리스트 목록 |
| POST | `/api/v1/watchlists` | 워치리스트 생성 |
| PUT | `/api/v1/watchlists/{id}` | 워치리스트 업데이트 |
| DELETE | `/api/v1/watchlists/{id}` | 워치리스트 삭제 |
| POST | `/api/v1/watchlists/{id}/symbols` | 심볼 추가 |
| DELETE | `/api/v1/watchlists/{id}/symbols/{symbolId}` | 심볼 제거 |

#### 알림

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/v1/alerts` | 알림 목록 |
| POST | `/api/v1/alerts` | 알림 생성 |
| PUT | `/api/v1/alerts/{id}` | 알림 수정 |
| DELETE | `/api/v1/alerts/{id}` | 알림 삭제 |
| PATCH | `/api/v1/alerts/{id}/toggle` | 활성/비활성 토글 |
| GET | `/api/v1/alerts/history` | 알림 히스토리 |

#### 스크리너

| Method | Endpoint | 설명 |
|--------|----------|------|
| POST | `/api/v1/screener/scan` | 스크리너 실행 (필터 조건 POST) |
| GET | `/api/v1/screener/presets` | 프리셋 목록 |
| POST | `/api/v1/screener/presets` | 프리셋 저장 |

#### 소셜

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/v1/ideas?symbol={symbol}&sort={sort}` | 아이디어 목록 |
| POST | `/api/v1/ideas` | 아이디어 발행 |
| GET | `/api/v1/ideas/{id}` | 아이디어 상세 |
| POST | `/api/v1/ideas/{id}/like` | 좋아요 |
| DELETE | `/api/v1/ideas/{id}/like` | 좋아요 취소 |
| GET | `/api/v1/ideas/{id}/comments` | 댓글 목록 |
| POST | `/api/v1/ideas/{id}/comments` | 댓글 작성 |
| POST | `/api/v1/users/{id}/follow` | 팔로우 |
| DELETE | `/api/v1/users/{id}/follow` | 언팔로우 |
| GET | `/api/v1/users/{id}/profile` | 사용자 프로필 |

#### 트레이딩

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/v1/trading/paper/account` | 페이퍼 계좌 조회 |
| POST | `/api/v1/trading/paper/orders` | 주문 실행 |
| DELETE | `/api/v1/trading/paper/orders/{id}` | 주문 취소 |
| GET | `/api/v1/trading/paper/positions` | 포지션 조회 |
| GET | `/api/v1/trading/paper/history` | 체결 내역 |
| POST | `/api/v1/trading/paper/reset` | 계좌 리셋 |

#### 스크립트

| Method | Endpoint | 설명 |
|--------|----------|------|
| GET | `/api/v1/scripts` | 내 스크립트 목록 |
| POST | `/api/v1/scripts` | 스크립트 저장 |
| PUT | `/api/v1/scripts/{id}` | 스크립트 업데이트 |
| POST | `/api/v1/scripts/{id}/compile` | 스크립트 컴파일 |
| POST | `/api/v1/scripts/{id}/publish` | 스크립트 퍼블리시 |
| GET | `/api/v1/scripts/public?q={query}` | 공개 스크립트 검색 |

### 10.2 API 응답 형식

```typescript
// 성공 응답
interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    hasMore?: boolean;
  };
}

// 에러 응답
interface ApiError {
  success: false;
  error: {
    code: string;           // 예: 'SYMBOL_NOT_FOUND'
    message: string;        // 사용자 표시용 메시지
    details?: unknown;      // 추가 정보 (개발 모드)
  };
}
```

### 10.3 Rate Limiting

| 엔드포인트 그룹 | 제한 (분당) | 플랜별 차등 |
|---------------|-----------|-----------|
| 인증 API | 10 | 동일 |
| 마켓 데이터 조회 | 60 | Basic: 60, Premium: 300 |
| 차트/드로잉 CRUD | 120 | 동일 |
| 스크리너 실행 | 10 | Basic: 10, Premium: 60 |
| 소셜 API | 60 | 동일 |
| WebSocket 연결 | 5 | 동일 |

---

## 11. 실시간 데이터 파이프라인

### 11.1 데이터 흐름

```
거래소 API ──▶ Data Ingester ──▶ Redis Pub/Sub ──▶ WebSocket Server ──▶ 클라이언트
                    │                   │
                    ▼                   ▼
              TimescaleDB          Alert Evaluator
              (OHLCV 저장)         (알림 조건 평가)
```

### 11.2 가격 데이터 정규화

```typescript
interface NormalizedTick {
  symbol: string;           // BINANCE:BTCUSDT
  last: number;             // 최종 체결가
  bid: number;              // 매수 호가
  ask: number;              // 매도 호가
  volume: number;           // 24h 거래량
  change: number;           // 전일 대비 변동
  changePercent: number;    // 전일 대비 변동률
  timestamp: number;        // Unix ms
}

interface NormalizedBar {
  symbol: string;
  timeframe: string;
  time: number;             // 봉 시작 시각 (Unix ms)
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
```

### 11.3 봉 생성 로직

```typescript
// 틱 → OHLCV 봉 집계
class BarAggregator {
  private currentBars: Map<string, OHLCVBar>; // key: symbol:timeframe

  onTick(tick: NormalizedTick): void {
    for (const tf of ACTIVE_TIMEFRAMES) {
      const key = `${tick.symbol}:${tf}`;
      const barStartTime = this.getBarStartTime(tick.timestamp, tf);

      if (!this.currentBars.has(key) || this.currentBars.get(key)!.time !== barStartTime) {
        // 이전 봉 마감 → 저장 & 전송
        if (this.currentBars.has(key)) {
          this.emitBar(this.currentBars.get(key)!);
        }
        // 새 봉 시작
        this.currentBars.set(key, {
          time: barStartTime, timeframe: tf, symbol: tick.symbol,
          open: tick.last, high: tick.last, low: tick.last, close: tick.last,
          volume: 0,
        });
      }

      const bar = this.currentBars.get(key)!;
      bar.high = Math.max(bar.high, tick.last);
      bar.low = Math.min(bar.low, tick.last);
      bar.close = tick.last;
      bar.volume += tick.volume;
    }
  }
}
```

### 11.4 WebSocket 연결 관리

| 항목 | 설정 |
|------|------|
| 하트비트 간격 | 30초 (ping/pong) |
| 재연결 전략 | 지수 백오프 (1s, 2s, 4s, 8s, 최대 30s) |
| 최대 구독 심볼 | Basic: 50, Premium: 500 |
| 메시지 압축 | permessage-deflate |
| 연결 인증 | 초기 연결 시 JWT 토큰 |

---

## 12. 알림 시스템

### 12.1 알림 조건 스키마

```typescript
interface AlertCondition {
  // 소스 (왼쪽 피연산자)
  source: {
    type: 'price' | 'indicator' | 'drawing' | 'volume';
    symbol: string;
    field?: string;           // close, open, high, low, rsi, macd 등
    params?: Record<string, number>; // 지표 파라미터
  };

  // 연산자
  operator:
    | 'crossing'              // 교차
    | 'crossing_up'           // 상향 교차
    | 'crossing_down'         // 하향 교차
    | 'greater_than'          // 초과
    | 'less_than'             // 미만
    | 'entering_channel'      // 채널 진입
    | 'exiting_channel'       // 채널 이탈
    | 'percent_change';       // % 변동

  // 타겟 (오른쪽 피연산자)
  target: {
    type: 'value' | 'indicator' | 'drawing_line';
    value?: number;
    symbol?: string;
    field?: string;
    params?: Record<string, number>;
  };
}
```

### 12.2 알림 평가 엔진

```
Redis Pub/Sub (가격 업데이트)
        │
        ▼
┌───────────────┐     ┌────────────────┐
│ Alert         │────▶│ Notification   │
│ Evaluator     │     │ Dispatcher     │
│               │     │                │
│ - 조건 매칭    │     │ - 팝업 (WS)    │
│ - 빈도 체크    │     │ - 이메일       │
│ - 상태 업데이트 │     │ - 웹훅 (HTTP)  │
│               │     │ - 푸시 (FCM)   │
└───────────────┘     └────────────────┘
```

### 12.3 웹훅 발송

```typescript
interface WebhookPayload {
  // 요청 형식
  method: 'POST';
  headers: {
    'Content-Type': 'application/json';
    'X-TradingView-Signature': string;  // HMAC-SHA256 서명
  };
  body: {
    alert_name: string;
    symbol: string;
    exchange: string;
    close: number;
    open: number;
    high: number;
    low: number;
    volume: number;
    time: string;           // ISO 8601
    message: string;        // 사용자 정의 메시지 (플레이스홀더 치환됨)
  };
}
```

---

## 13. 트레이딩 통합

### 13.1 브로커 어댑터 인터페이스

```typescript
interface IBrokerAdapter {
  name: string;
  supportedOrderTypes: OrderType[];
  supportedAssets: AssetClass[];

  // 인증
  connect(credentials: BrokerCredentials): Promise<void>;
  disconnect(): Promise<void>;

  // 계좌
  getAccount(): Promise<BrokerAccount>;
  getPositions(): Promise<Position[]>;

  // 주문
  placeOrder(order: OrderRequest): Promise<OrderResult>;
  cancelOrder(orderId: string): Promise<void>;
  modifyOrder(orderId: string, changes: Partial<OrderRequest>): Promise<OrderResult>;
  getOrders(filter?: OrderFilter): Promise<Order[]>;
  getOrderHistory(filter?: OrderFilter): Promise<Order[]>;

  // 실시간
  onOrderUpdate(handler: (order: Order) => void): void;
  onPositionUpdate(handler: (position: Position) => void): void;
}
```

### 13.2 페이퍼 트레이딩 엔진

| 기능 | 구현 방식 |
|------|----------|
| 주문 체결 시뮬레이션 | 실시간 가격 기반, 시장가 즉시 체결, 지정가 조건 충족 시 체결 |
| 슬리피지 시뮬레이션 | 시장가 주문 시 0.05~0.1% 랜덤 슬리피지 |
| 잔고 관리 | PostgreSQL 기반 트랜잭셔널 잔고 업데이트 |
| 포지션 추적 | 평균 매입가, 미실현 손익 실시간 계산 |
| 계좌 리셋 | 잔고 $100,000 초기화, 히스토리 보존 옵션 |

---

## 14. 소셜 & 커뮤니티

### 14.1 아이디어 퍼블리싱 흐름

```
차트 분석 작성 → 스냅샷 캡처 → 아이디어 폼 작성 → 발행
                   │                                  │
                   ▼                                  ▼
             S3 업로드                          PostgreSQL 저장
             (이미지)                           + Redis 캐시
                                               + 피드 갱신
```

### 14.2 실시간 채팅

| 항목 | 설계 |
|------|------|
| 프로토콜 | WebSocket (기존 가격 스트림과 동일 연결, 멀티플렉싱) |
| 메시지 저장 | PostgreSQL (최근 1000건), 오래된 메시지 아카이빙 |
| 채팅방 유형 | 심볼별, 카테고리별, DM |
| 스팸 방지 | Rate limit (10msg/min), 최소 평판 5 |

### 14.3 평판 시스템

```typescript
// 평판 점수 계산
const reputationRules = {
  idea_like_received: +1,     // 아이디어 좋아요 받음
  idea_published: +2,         // 아이디어 발행
  follower_gained: +1,        // 팔로워 획득
  script_like_received: +1,   // 스크립트 좋아요 받음
  reported_content: -10,      // 신고된 콘텐츠
  spam_detected: -20,         // 스팸 감지
};
```

---

## 15. 인증 & 인가

### 15.1 인증 흐름

```
┌────────┐   이메일/비밀번호   ┌──────────┐   JWT 발급   ┌────────┐
│ Client │──────────────────▶│ Auth     │────────────▶│ Client │
│        │                   │ Service  │             │        │
│        │   OAuth 리다이렉트  │          │             │        │
│        │──────────────────▶│          │             │        │
│        │                   │          │             │        │
│        │   2FA TOTP 입력    │          │             │        │
│        │──────────────────▶│          │             │        │
└────────┘                   └──────────┘             └────────┘
```

### 15.2 JWT 토큰 구조

```typescript
interface AccessTokenPayload {
  sub: string;          // userId
  username: string;
  plan: string;         // basic/essential/plus/premium/ultimate
  iat: number;
  exp: number;          // 15분
}

interface RefreshTokenPayload {
  sub: string;
  jti: string;          // 토큰 고유 ID (블랙리스트용)
  iat: number;
  exp: number;          // 7일
}
```

### 15.3 인가 (플랜별 기능 제한)

```typescript
const PLAN_LIMITS = {
  basic: {
    maxChartsPerTab: 1,
    maxIndicatorsPerChart: 3,
    maxAlerts: 1,
    maxSavedLayouts: 1,
    maxHistoricalBars: 5_000,
    realtimeData: false,
    barReplay: false,
    volumeProfile: false,
    secondsChart: false,
    tickChart: false,
    volumeFootprint: false,
    autoPatternRecognition: false,
    csvExport: false,
    webhook: false,
  },
  essential: {
    maxChartsPerTab: 2,
    maxIndicatorsPerChart: 5,
    maxAlerts: 20,
    maxSavedLayouts: 5,
    maxHistoricalBars: 10_000,
    realtimeData: 'partial',
    barReplay: 'limited',
    volumeProfile: 'limited',
    secondsChart: false,
    tickChart: false,
    volumeFootprint: false,
    autoPatternRecognition: false,
    csvExport: false,
    webhook: true,
  },
  // ... plus, premium, ultimate
} as const;
```

---

## 16. 성능 요구사항

### 16.1 프론트엔드 성능 목표

| 메트릭 | 목표 | 측정 방법 |
|--------|------|----------|
| 차트 렌더링 FPS | >= 60fps | requestAnimationFrame 기반 측정 |
| 초기 로드 (FCP) | < 1.5s | Lighthouse |
| 인터랙티브 (TTI) | < 3s | Lighthouse |
| 번들 크기 (gzip) | < 500KB (초기) | Vite 빌드 분석 |
| 메모리 사용 | < 300MB (차트 1개) | Chrome DevTools |
| 지표 계산 | < 100ms (10,000바) | Web Worker 성능 측정 |
| 드로잉 히트 테스트 | < 5ms (100개 드로잉) | Performance.now() |

### 16.2 백엔드 성능 목표

| 메트릭 | 목표 |
|--------|------|
| API 응답 시간 (p50) | < 50ms |
| API 응답 시간 (p99) | < 200ms |
| OHLCV 데이터 로딩 | < 500ms (10,000바) |
| WebSocket 메시지 지연 | < 100ms (서버 → 클라이언트) |
| 동시 WebSocket 연결 | 100,000+ (서버당 10,000) |
| 알림 발송 지연 | < 1s (조건 충족 → 발송) |

### 16.3 프론트엔드 최적화 전략

| 전략 | 적용 영역 |
|------|----------|
| **코드 스플리팅** | 라우트 기반 + 기능 모듈 단위 lazy import |
| **가상화** | 워치리스트, 스크리너 테이블 (react-window) |
| **Canvas 레이어링** | 정적/동적 레이어 분리, 변경된 레이어만 재렌더 |
| **TypedArray** | 지표 계산 데이터에 Float64Array 사용 |
| **Web Worker** | 지표 계산, Pine Script 실행, 데이터 파싱 |
| **requestAnimationFrame** | 차트 렌더링 루프 |
| **메모이제이션** | 지표 결과 캐싱, React.memo 적절 사용 |
| **데이터 청킹** | OHLCV 데이터 페이지네이션 로딩 |
| **WebGL 배치 렌더링** | 볼륨 프로파일, 풋프린트 차트 |

---

## 17. 인프라 & 배포

### 17.1 환경 구성

| 환경 | 용도 | 인프라 |
|------|------|--------|
| Local | 개발 | Docker Compose (PostgreSQL, TimescaleDB, Redis, MinIO) |
| Staging | 테스트/QA | Kubernetes (단일 노드) |
| Production | 프로덕션 | Kubernetes (멀티 노드, 오토스케일링) |

### 17.2 Docker Compose (개발 환경)

```yaml
# 주요 서비스 구성
services:
  postgres:     # PostgreSQL 16 + TimescaleDB
  redis:        # Redis 7
  minio:        # S3 호환 객체 스토리지
  meilisearch:  # 검색 엔진
  app:          # Fastify 백엔드
  web:          # Vite 프론트엔드 (dev server)
```

### 17.3 CI/CD 파이프라인

```
Push to main
     │
     ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌───────────┐
│ Lint & Type  │──▶│ Unit Tests  │──▶│ Build       │──▶│ E2E Tests │
│ Check        │   │ (Vitest)    │   │ (Vite +     │   │(Playwright│
│ (ESLint +   │   │             │   │  tsc)       │   │           │
│  tsc)       │   │             │   │             │   │           │
└─────────────┘   └─────────────┘   └─────────────┘   └─────┬─────┘
                                                              │
                                                         ┌────▼────┐
                                                         │ Deploy  │
                                                         │ to      │
                                                         │ Staging │
                                                         └─────────┘
```

### 17.4 모니터링 대시보드

| 대시보드 | 메트릭 |
|---------|--------|
| 시스템 헬스 | CPU, 메모리, 디스크, 네트워크 |
| API 성능 | 요청 수, 응답 시간, 에러율, 상태 코드 분포 |
| WebSocket | 활성 연결 수, 메시지 처리량, 에러율 |
| 비즈니스 | 동시 접속자, 활성 알림 수, 일일 아이디어 수 |
| 데이터 파이프라인 | 틱 처리량, 봉 생성 지연, 데이터 소스 상태 |

---

## 18. 보안

### 18.1 보안 체크리스트

| 영역 | 조치 |
|------|------|
| **인증** | bcrypt(cost=12) 비밀번호 해싱, JWT RS256 서명, 리프레시 토큰 로테이션 |
| **통신** | TLS 1.3 필수, HSTS 헤더, WSS만 허용 |
| **입력 검증** | Zod 스키마 기반 전체 입력 검증, SQL 파라미터화 |
| **XSS 방지** | CSP 헤더, React 기본 이스케이핑, 마크다운 서니타이징 (DOMPurify) |
| **CSRF 방지** | SameSite 쿠키, CSRF 토큰 (상태 변경 요청) |
| **Rate Limiting** | 엔드포인트별 분당 요청 제한, 브루트포스 차단 |
| **웹훅 보안** | HMAC-SHA256 서명 검증, 2FA 필수, URL 검증 |
| **Pine Script 샌드박스** | Web Worker 격리, 실행 시간/메모리 제한, API 접근 차단 |
| **데이터 보호** | 민감 데이터 암호화 (AES-256), PII 마스킹 |
| **의존성** | npm audit, Dependabot, 라이선스 체크 |

### 18.2 OWASP Top 10 대응

| 취약점 | 대응 |
|--------|------|
| A01: Broken Access Control | RBAC, 플랜별 기능 제한, API 레벨 인가 검증 |
| A02: Cryptographic Failures | TLS, bcrypt, AES-256, 시크릿 관리 (환경변수/Vault) |
| A03: Injection | 파라미터화 쿼리 (Drizzle ORM), 입력 검증 (Zod) |
| A04: Insecure Design | 위협 모델링, 최소 권한 원칙 |
| A05: Security Misconfiguration | 보안 헤더, 프로덕션 디버그 비활성화, 기본 자격증명 제거 |
| A07: Auth Failures | 2FA, 계정 잠금, 비밀번호 정책 |

---

## 19. 테스트 전략

### 19.1 테스트 피라미드

| 계층 | 도구 | 커버리지 목표 | 대상 |
|------|------|-------------|------|
| **단위 테스트** | Vitest | 80% | 지표 계산, 스케일 변환, 유틸리티, 비즈니스 로직 |
| **통합 테스트** | Vitest + Supertest | 70% | API 엔드포인트, DB 쿼리, WebSocket 메시지 |
| **E2E 테스트** | Playwright | 핵심 시나리오 | 차트 렌더링, 드로잉, 알림 생성, 매매 흐름 |
| **비주얼 회귀** | Playwright (스크린샷) | 핵심 UI | 차트 외관, 드로잉 렌더링, 테마 |
| **성능 테스트** | Vitest bench + k6 | P1 기능 | 차트 렌더링 FPS, API 응답 시간, WS 처리량 |

### 19.2 핵심 테스트 시나리오

| 시나리오 | 유형 | 설명 |
|---------|------|------|
| 차트 OHLCV 렌더링 | E2E | 데이터 로드 → 캔들스틱 렌더링 → 스크롤/줌 |
| 지표 계산 정확도 | Unit | SMA/EMA/RSI 등 알려진 데이터셋 대비 검증 |
| 드로잉 생성/편집 | E2E | 추세선 그리기 → 이동 → 삭제 |
| 실시간 가격 업데이트 | Integration | WS 연결 → 틱 수신 → 차트 업데이트 |
| 알림 트리거 | Integration | 알림 생성 → 가격 조건 충족 → 알림 발송 확인 |
| 페이퍼 트레이딩 | Integration | 주문 실행 → 체결 → 잔고 업데이트 |
| Pine Script 컴파일/실행 | Unit | 스크립트 → AST → 바이트코드 → 실행 결과 검증 |

---

## 20. Phase별 구현 범위

### Phase 1: MVP (핵심) — 예상 기간: 8~12주

| 모듈 | 구현 범위 |
|------|----------|
| **차트 엔진** | 캔들스틱/라인/바 렌더러, 시간/가격 스케일, 크로스헤어, 줌/패닝 |
| **타임프레임** | 1m, 5m, 15m, 1h, 4h, 1D, 1W, 1M |
| **드로잉 도구** | 추세선, 수평선, 수직선, 레이, 피보나치 되돌림 |
| **기술 지표** | SMA, EMA, RSI, MACD, Bollinger Bands, Volume, VWAP, Stochastic, ATR, Ichimoku |
| **워치리스트** | 생성/편집, 심볼 추가/제거, 실시간 가격 |
| **알림** | 가격 교차 조건, 브라우저 팝업 |
| **인증** | 이메일 회원가입/로그인, JWT |
| **UI** | 다크/라이트 모드, 반응형 레이아웃, 심볼 검색 |
| **마켓 데이터** | 1개 데이터 소스 연동 (암호화폐 또는 주식) |
| **인프라** | Docker Compose 개발 환경, CI/CD 파이프라인 |

### Phase 2: 분석 도구 확장 — 예상 기간: 8~10주

| 모듈 | 구현 범위 |
|------|----------|
| **드로잉 도구** | 전체 드로잉 도구 (채널, 피치포크, 갠, 패턴, 기하학, 어노테이션) |
| **기술 지표** | 50종+ 확장 (전체 추세/모멘텀/변동성/볼륨 지표) |
| **스크리너** | 주식 스크리너 (기본 필터, 정렬, 페이징) |
| **볼륨 프로파일** | FRVP, VRVP |
| **멀티 레이아웃** | 2/4 분할, 심볼/타임프레임 동기화 |
| **바 리플레이** | 시간 되돌리기, 봉 단위 재생, 속도 조절 |
| **뉴스 피드** | 뉴스 소스 연동, 심볼별 필터링 |
| **차트 기능 확장** | Heikin Ashi, 로그 스케일, 차트 설정 패널, 템플릿 |

### Phase 3: 소셜 & 커뮤니티 — 예상 기간: 6~8주

| 모듈 | 구현 범위 |
|------|----------|
| **아이디어** | 발행, 차트 스냅샷, 마크다운 에디터 |
| **소셜** | 좋아요, 댓글, 팔로우, 사용자 프로필 |
| **평판** | 점수 계산, 배지 |
| **채팅** | 심볼별 채팅방, DM |
| **피드** | 소셜 피드 (팔로우 기반, 트렌딩) |

### Phase 4: 고급 기능 — 예상 기간: 10~14주

| 모듈 | 구현 범위 |
|------|----------|
| **Pine Script** | Lexer, Parser, Compiler, VM, 에디터 (구문 하이라이팅, 자동완성) |
| **백테스팅** | 전략 실행, 성과 지표, 에퀴티 커브, 거래 목록 |
| **풋프린트 차트** | 볼륨 풋프린트, 델타 |
| **자동 패턴 인식** | 캔들스틱 패턴 (12종), 차트 패턴 (9종) |
| **경제 캘린더** | 이벤트 목록, 중요도 필터, 차트 표시 |
| **히트맵** | 주식/암호화폐 히트맵, 섹터별 그룹핑 |

### Phase 5: 트레이딩 & 수익화 — 예상 기간: 10~14주

| 모듈 | 구현 범위 |
|------|----------|
| **페이퍼 트레이딩** | 가상 매매, 포지션 관리, 체결 시뮬레이션 |
| **브로커 연동** | 2~3개 브로커 어댑터 (Alpaca, Binance 등) |
| **DOM** | 호가창 UI, 주문 배치 |
| **구독 체계** | 플랜 관리, Stripe 결제 연동, 기능 게이팅 |
| **위젯** | 임베더블 차트 위젯, 티커 위젯 |
| **데스크톱 앱** | Tauri 기반 래퍼 |
| **모바일 앱** | React Native 기반 (핵심 기능) |
| **알림 확장** | 이메일, SMS, 웹훅, 서버사이드 알림 |

---

> **참고:** 본 문서는 REQUIREMENTS.md의 비즈니스 요구사항을 기반으로 작성된 기술적 요구사항 정의서이다.
> 각 Phase 착수 시 상세 설계 문서 (컴포넌트 명세, API 스키마, 와이어프레임)를 별도로 작성한다.
