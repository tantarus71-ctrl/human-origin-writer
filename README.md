# Human-Origin Writer

AI 초안 문서를 사무형 문서 또는 문학형 문장으로 재구성하는 Next.js 기반 MVP입니다.

## 핵심 기능

- OFFICE 변환: 보고서, 제안서, 이메일, 사업계획서, 마케팅 문안
- LITERARY 변환: 시, 산문, 에세이, 소설, 회고문
- 1차 변환, 2차 인간화, 3차 정밀 인간화
- 한국어 사전/어휘 참조 기반 표현 개선
- Dataset Hub 기반 문장/질문/검증 데이터 활용
- Business Plan Dataset Hub: 시장근거, 수익모델, 재무추정, 심사질문, 오답노트
- 사업계획서 PPTX 생성/다운로드
- Prisma + PostgreSQL 기반 저장 구조

## 로컬 실행

```bash
npm install
npm run db:up
npm run prisma:generate
npm run prisma:migrate
npm run db:seed
npm run dev:network
```

로컬 접속:

```text
http://127.0.0.1:3100
```

같은 와이파이 핸드폰 접속:

```text
http://<PC-IP>:3100
```

## 필수 환경변수

`.env.example`을 복사해 `.env`를 만듭니다.

```bash
cp .env.example .env
```

필수:

```text
DATABASE_URL
OPENAI_API_KEY
GEMINI_API_KEY
```

선택:

```text
OPENAI_MODEL
GEMINI_MODEL
NEXT_PUBLIC_APP_URL
```

주의:

```text
OPENAI_API_KEY, GEMINI_API_KEY는 서버 환경변수로만 둡니다.
NEXT_PUBLIC_ prefix를 붙이지 않습니다.
```

## 배포 최적 시나리오

추천 베타 배포 구조:

```text
Next.js App: Vercel
PostgreSQL: Neon
AI Keys: Vercel Environment Variables
```

진행 순서:

```text
1. 로컬에서 lint/build/prisma 검증
2. Neon PostgreSQL 생성
3. Neon DATABASE_URL 확보
4. Neon DATABASE_URL로 prisma migrate deploy 실행
5. 필요 시 seed/import 실행
6. GitHub 저장소에 push
7. Vercel에서 GitHub repo import
8. Root Directory를 human-origin-writer로 설정
9. Vercel 환경변수 등록
10. Deploy
11. 외부 URL에서 API 검증
```

## Vercel 설정

Vercel 프로젝트 설정:

```text
Framework Preset: Next.js
Root Directory: human-origin-writer
Install Command: npm install
Build Command: npm run build
Output Directory: .next
```

Vercel 환경변수:

```text
DATABASE_URL=<Neon pooled PostgreSQL URL>
OPENAI_API_KEY=<OpenAI server key>
GEMINI_API_KEY=<Gemini server key>
OPENAI_MODEL=gpt-4o-mini
GEMINI_MODEL=gemini-2.5-flash
NEXT_PUBLIC_APP_URL=<Vercel app URL>
```

## Neon DB 준비

Neon에서 PostgreSQL 프로젝트를 만든 뒤, 로컬 터미널에서:

```bash
set DATABASE_URL=<Neon DATABASE_URL>
npm run prisma:migrate:deploy
npm run db:seed
```

PowerShell에서는:

```powershell
$env:DATABASE_URL="<Neon DATABASE_URL>"
npm run prisma:migrate:deploy
npm run db:seed
```

대량 MVP 데이터셋이 필요하면:

```bash
npm run dataset:import:dry
npm run dataset:import
```

## 배포 전 체크

```bash
npm run deploy:check
npm run lint
npm run build
npm run prisma:generate
npm run prisma:migrate:deploy
```

`deploy:check`는 다음을 확인합니다.

```text
필수 파일
Prisma schema
배포 환경변수 존재 여부
Vercel 배포 체크리스트
```

## 배포 후 API 검증

외부 Vercel URL 기준으로 확인합니다.

```text
GET  /
GET  /api/datasets/stats
POST /api/business-plan/hub
POST /api/orchestrator/rewrite-validate
POST /api/orchestrator/humanize-again
POST /api/export/business-plan-pptx
```

사업계획서 Hub 테스트 예시:

```json
{
  "text": "AI가 고객센터 문의를 자동 분류하고 상담원이 긴급 문의를 먼저 처리하게 돕는 SaaS 사업",
  "region": "서울",
  "targetLength": 1200,
  "userAnswers": [
    {
      "inputType": "PAYING_CUSTOMER",
      "answer": "반복 문의가 많은 중소형 고객센터 운영팀"
    }
  ]
}
```

## 운영 주의사항

- 로컬 `localhost:5433` DATABASE_URL은 Vercel에서 사용할 수 없습니다.
- Vercel에는 반드시 Neon/Supabase/Railway 같은 외부 PostgreSQL URL을 넣어야 합니다.
- AI API 비용은 변환 횟수, 글자수, 2차/3차 사용량에 따라 증가합니다.
- API 키가 저장소에 커밋되지 않도록 `.env`는 절대 push하지 않습니다.
- 사업계획서 외부 데이터 어댑터는 현재 mock입니다. 실제 KOSIS/ECOS/DART/data.go.kr 연결 시 adapter만 교체하면 됩니다.

## 추천 로드맵

```text
1. 로컬 + Cloudflare Tunnel로 최종 기능 검증
2. Vercel + Neon으로 베타 배포
3. 사용량 측정
4. 로그인/사용량 제한/결제/관리자 대시보드 추가
5. 사용자가 늘면 Cloud Run 또는 유료 DB로 확장
```
