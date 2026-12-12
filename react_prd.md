# React 게임 업적 트래커 앱 (Game Achievement Tracker) PRD

## 1. 프로젝트 개요 및 기술 스택
- **목표**: Spring Boot 백엔드 API(`http://localhost:8080/api/v1/...`)와 통신하여 **공용 게임 및 업적 카탈로그를 탐색**하고, **개인별 업적 달성 상태(`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`) 및 공략·소감 메모를 관리(조회, 등록, 수정, 삭제)**하며 유튜브 공략 영상을 바로 검색하는 CSR 웹 애플리케이션 구축
- **패키지 매니저 규칙 (필수)**: 모든 패키지 설치, CLI 실행, 빌드 스크립트는 반드시 **`pnpm`** 및 **`pnpm dlx`**만 사용한다. (`npm`, `npx`, `yarn` 사용 금지)

| 영역 | 기술 스택 | 비고 |
| :--- | :--- | :--- |
| **패키지 매니저** | `pnpm`, `pnpm dlx` | `pnpm install`, `pnpm add`, `pnpm dlx shadcn@latest add ...` |
| **빌드 / 렌더링** | Vite + React (TypeScript) | 순수 **CSR (Client-Side Rendering)** 아키텍처 |
| **라우팅** | React Router (`react-router`) | 보호된 라우트(`ProtectedRoute`) 적용 |
| **HTTP 클라이언트** | Axios (`axios`) | 요청(`Bearer` 토큰)/응답(`401` 자동 재발급) 인터셉터 고정 |
| **서버 상태 관리** | TanStack Query (`@tanstack/react-query`) | 공용 게임·업적 및 개인 업적 기록 캐싱, 등록·수정·삭제 후 캐시 무효화 |
| **클라이언트 상태** | Zustand (`zustand`) | 인증 토큰(`accessToken`, `refreshToken`) 및 사용자 이메일 관리 |
| **UI 컴포넌트** | shadcn/ui + Tailwind CSS | 라이트 모드 기본 단일 테마 (다크 모드 미적용) |
| **배포 환경** | Vercel (프론트) / Render (백엔드) | `vercel.json` SPA 리라이트 및 `VITE_API_BASE_URL` 환경 변수 분리 |

---

## 2. 화면 구성 (Routes)
- 미인증 사용자가 `/`, `/games/*`, `/my-achievements/*` 경로 접근 시 `/login`으로 리다이렉트한다.

| 경로 | 화면명 | 접근 권한 | 주요 기능 |
| :--- | :--- | :--- | :--- |
| `/login` | 로그인 | 비회원 | 이메일/비밀번호 로그인, 회원가입 페이지 이동 |
| `/signup` | 회원가입 | 비회원 | 이메일/비밀번호(6자 이상) 회원가입 후 로그인 이동 |
| `/` | 내 업적 기록 대시보드 | 회원 전용 | 내 업적 기록 카드 목록 조회(게임별 필터, 달성률 요약), 새 업적 기록 등록 버튼, 공용 게임/업적 카탈로그 이동, 로그아웃 버튼 |
| `/games` | 공용 게임 및 업적 카탈로그 | 회원 전용 | 전체 공용 게임 목록 조회, 새 게임 등록 다이얼로그, 게임별 공용 업적 목록 조회 및 새 공용 업적 등록, **"내 기록에 추가"** 바로가기 버튼 |
| `/my-achievements/new` | 내 업적 기록 등록 | 회원 전용 | 공용 게임 선택 → 해당 게임의 공용 업적 선택, 달성 상태(`NOT_STARTED` / `IN_PROGRESS` / `COMPLETED`) 및 공략·소감 메모 입력 후 등록 |
| `/my-achievements/:id` | 내 업적 기록 상세 / 수정 | 회원 전용 | 공식 달성 조건·등급(`tier`)·달성 일시(`achievedAt`)·공략 메모 확인, **유튜브 공략 검색 버튼**, 수정 모드 전환 및 삭제 |

---

## 3. 핵심 유즈케이스 (Use Cases)

### UC-01. 회원가입 및 로그인
- **액터**: 미인증 사용자
- **기본 흐름**:
  1. 사용자가 `/signup`에서 이메일과 비밀번호(6자 이상)를 입력하고 제출하면 Axios로 `POST /api/v1/auth/signup`을 호출한다.
  2. 가입 성공 시 안내 토스트(`Toast`)를 띄우고 `/login`으로 이동한다.
  3. `/login`에서 로그인을 제출하면 Axios로 `POST /api/v1/auth/login`을 호출하고, 응답받은 `access_token`, `refresh_token`을 Zustand `useAuthStore`에 저장한 뒤 `/`로 이동한다.
- **예외 흐름**:
  - 입력값 유효성 실패 또는 `400`/`401` 응답 시 폼 하단 또는 토스트로 에러 메시지를 표시한다.

### UC-02. 토큰 자동 재발급 및 로그아웃
- **액터**: 인증된 사용자
- **기본 흐름**:
  1. 모든 API 요청 시 Axios 요청 인터셉터가 `accessToken`이 존재하면 `Authorization: Bearer {accessToken}` 헤더를 자동 주입한다.
  2. API 응답이 `401 Unauthorized`이면 Axios 응답 인터셉터가 `POST /api/v1/auth/refresh`에 `refreshToken`을 담아 재발급을 요청하고, 갱신된 토큰으로 원래 요청을 재시도한다.
  3. 사용자가 헤더의 로그아웃 버튼을 클릭하면 `POST /api/v1/auth/logout`을 호출하고, Zustand 스토어와 TanStack Query 캐시를 초기화한 뒤 `/login`으로 이동한다.
- **예외 흐름**:
  - 토큰 재발급(`refresh`)마저 실패하면 즉시 인증 상태를 비우고 `/login`으로 강제 이동한다.

### UC-03. 공용 게임 및 공용 업적 카탈로그 조회·등록
- **액터**: 인증된 사용자
- **기본 흐름**:
  1. `/games` 진입 시 `GET /api/v1/games`로 공용 게임 목록을 조회한다.
  2. 특정 게임을 선택하면 `GET /api/v1/games/{gameId}/achievements`로 해당 게임의 공용 업적 목록(제목, 공식 달성 조건, 등급 `Bronze`/`Silver`/`Gold`/`Platinum`)을 표시한다.
  3. 카탈로그에 없는 게임이나 업적은 `POST /api/v1/games` 및 `POST /api/v1/games/{gameId}/achievements`를 통해 직접 추가할 수 있다.
  4. 각 공용 업적 카드의 **"내 기록에 추가"** 버튼을 누르면 `achievementId` 쿼리 파라미터를 달아 `/my-achievements/new?achievementId={id}`로 이동한다.

### UC-04. 내 업적 기록 전체 목록 조회 및 게임별 필터링
- **액터**: 인증된 사용자
- **기본 흐름**:
  1. `/` 진입 시 TanStack Query(`useQuery`)와 Axios(`GET /api/v1/my-achievements`)로 본인의 업적 기록 목록을 불러온다. (상단 게임 필터 선택 시 `GET /api/v1/my-achievements?gameId={gameId}` 호출)
  2. 상단에 전체 등록 업적 수 대비 `COMPLETED` 달성 개수·진행률(`%`) 요약을 표시한다.
  3. 로딩 중에는 `shadcn/ui`의 `Skeleton` 카드를 표시한다.
  4. 각 카드에 게임명, 업적명, 등급 배지(`Bronze`~`Platinum`), 달성 상태 배지(`미시작` / `진행중` / `달성완료`), 개인 공략 메모 미리보기, 달성 일시(`achievedAt`)를 렌더링한다.
- **예외 흐름**:
  - 등록된 개인 업적 기록이 없으면 빈 상태 안내 문구와 첫 업적 기록 등록 버튼을 표시한다.

### UC-05. 내 업적 기록 등록
- **액터**: 인증된 사용자
- **기본 흐름**:
  1. `/my-achievements/new`에서 공용 게임을 선택하면 `GET /api/v1/games/{gameId}/achievements`로 업적 드롭다운을 채운다.
  2. `achievementId`(필수 UUID), `status`(`NOT_STARTED` | `IN_PROGRESS` | `COMPLETED`, 기본값 `IN_PROGRESS`), `memo`(필수, 1자 이상 공략/소감 메모)를 입력한다.
  3. 제출 시 `useMutation`과 Axios(`POST /api/v1/my-achievements`)를 호출한다.
  4. 성공 시 `['my-achievements']` 쿼리 캐시를 무효화(`invalidateQueries`)하고 `/`로 이동한다.
- **예외 흐름**:
  - 이미 동일한 `achievementId`를 내 기록에 등록한 경우 백엔드에서 반환하는 중복 등록 에러(`400`) 메시지를 토스트로 안내한다.

### UC-06. 내 업적 기록 상세 조회, 유튜브 공략 검색, 수정 및 삭제
- **액터**: 인증된 사용자
- **기본 흐름**:
  1. `/my-achievements/:id` 진입 시 `useQuery`와 Axios(`GET /api/v1/my-achievements/{id}`)로 상세 정보를 조회한다.
  2. **유튜브 공략 검색**: 상세 화면의 **`유튜브 공략 검색`** 버튼을 클릭하면 `https://www.youtube.com/results?search_query=${encodeURIComponent(`${item.gameTitle} ${item.achievementTitle} 업적 공략`)}` 주소를 새 탭(`target="_blank"`)으로 연다.
  3. **수정**: 수정 버튼 클릭 시 달성 상태(`status`)와 공략 메모(`memo`) 입력 폼으로 전환되며, 저장 시 `PUT /api/v1/my-achievements/{id}` 호출 후 상세 및 목록 캐시를 무효화한다. (`COMPLETED`로 변경 시 백엔드에서 `achievedAt` 자동 기록)
  4. **삭제**: 삭제 버튼 클릭 시 `shadcn/ui`의 `AlertDialog`로 재확인한 뒤 `DELETE /api/v1/my-achievements/{id}`를 호출하고 `/`로 이동한다.

---

## 4. 백엔드 API 및 TypeScript 모델 명세
- **Base URL**: `import.meta.env.VITE_API_BASE_URL` (로컬: `http://localhost:8080`, 운영: Render URL)

```typescript
// ================= 인증 (Auth) =================
export interface AuthRequest {
  email: string;
  password: string; // 최소 6자 이상
}

export interface SupabaseTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// ================= 공용 게임 (Games) =================
export interface GameResponse {
  id: string;          // uuid
  createdAt: string;   // ISO date-time
  title: string;
  platform: string;
  genre: string;
  description: string;
}

export interface CreateGameRequest {
  title: string;
  platform: string;
  genre: string;
  description?: string;
}

export interface UpdateGameRequest {
  title: string;
  platform: string;
  genre: string;
  description?: string;
}

// ================= 공용 업적 (Achievements) =================
export type AchievementTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | string;

export interface AchievementResponse {
  id: string;            // uuid
  createdAt: string;     // ISO date-time
  gameId: string;        // uuid
  gameTitle: string;
  title: string;
  conditionDesc: string;
  tier: AchievementTier;
}

export interface CreateAchievementRequest {
  title: string;
  conditionDesc: string;
  tier?: AchievementTier; // 기본값 'Bronze'
}

// ================= 개인 업적 기록 (My Achievements) =================
export type AchievementStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export interface UserAchievementResponse {
  id: string;               // uuid (개인 기록 PK)
  createdAt: string;        // ISO date-time
  userId: string;           // uuid
  gameId: string;           // uuid
  gameTitle: string;
  achievementId: string;    // uuid (공용 업적 FK)
  achievementTitle: string;
  conditionDesc: string;
  tier: AchievementTier;
  status: AchievementStatus;
  memo: string;
  achievedAt: string | null; // ISO date-time | null
}

export interface CreateUserAchievementRequest {
  achievementId: string;     // uuid
  status: AchievementStatus; // NOT_STARTED | IN_PROGRESS | COMPLETED
  memo: string;              // minLength: 1
}

export interface UpdateUserAchievementRequest {
  status: AchievementStatus;
  memo: string;              // minLength: 1
}
```

---

## 5. 권장 디렉터리 구조

```text
├── vercel.json                       # Vercel SPA 새로고침 404 방지 설정
├── .env.example                      # VITE_API_BASE_URL 템플릿
├── .env.local                        # 로컬 환경 변수 (Git 제외)
└── src/
    ├── api/
    │   ├── axiosInstance.ts          # Axios 인스턴스 및 토큰/401 인터셉터
    │   ├── authApi.ts                # login, signup, refresh, logout
    │   ├── gameApi.ts                # getGames, getGame, createGame, updateGame, deleteGame
    │   └── achievementApi.ts         # 공용 업적(getAchievementsByGame, createAchievement) + 개인 기록 CRUD
    ├── components/
    │   ├── ui/                       # pnpm dlx shadcn@latest add 로 설치된 컴포넌트
    │   ├── Layout.tsx                # 상단 헤더(로고, 내 업적 / 게임 카탈로그 탭, 사용자 이메일, 로그아웃)
    │   └── ProtectedRoute.tsx        # 인증 여부 가드
    ├── hooks/
    │   ├── useGames.ts               # 공용 게임 및 공용 업적 TanStack Query 훅
    │   └── useUserAchievements.ts    # 개인 업적 기록 TanStack Query 훅
    ├── pages/
    │   ├── LoginPage.tsx
    │   ├── SignupPage.tsx
    │   ├── MyAchievementListPage.tsx   # 내 업적 기록 대시보드 + 게임 필터 + 진행률 요약
    │   ├── GameCatalogPage.tsx         # 공용 게임 및 업적 탐색/등록 카탈로그
    │   ├── MyAchievementCreatePage.tsx # 새 개인 업적 기록 등록
    │   └── MyAchievementDetailPage.tsx # 상세 보기 + 유튜브 공략 검색 + 수정/삭제
    ├── store/
    │   └── useAuthStore.ts           # Zustand 인증 상태 관리
    ├── types/
    │   └── api.ts                    # API 요청/응답 TypeScript 인터페이스
    ├── App.tsx                       # QueryClientProvider 및 React Router 라우터 설정
    └── main.tsx
```

---

## 6. 배포 및 환경 설정 (Vercel + Render)

1. **환경 변수 (`VITE_API_BASE_URL`)**
   - 로컬 `.env.local`: `VITE_API_BASE_URL=http://localhost:8080`
   - Vercel 환경 변수: Render 배포 서버 URL (`https://<서비스명>.onrender.com`) 등록
2. **Vercel SPA 라우팅 (`vercel.json`)**
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/" }
     ]
   }
   ```
3. **Render 무료 플랜 콜드 스타트(Cold Start) 대응**
   - `axiosInstance`의 `timeout`을 `60000`(60초)으로 설정한다.
   - 첫 요청이 3초 이상 지연될 경우 사용자에게 *"백엔드 서버를 깨우는 중입니다. 최대 1분 정도 소요될 수 있습니다..."* 안내 메시지를 표시한다.
4. **보안 참고 사항**
   - 초기 구현에서는 Zustand 상태(`sessionStorage` 또는 메모리)로 토큰을 관리하며, 추후 보안 고도화 시 XSS 방어를 위해 백엔드 `HttpOnly` 쿠키 방식으로 전환한다.