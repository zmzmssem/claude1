@AGENTS.md

# 프로젝트 개요

Next.js 16.2.3 + React 19.2.4 + TypeScript + Tailwind CSS v4 기반 App Router 프로젝트.

> **주의**: 이 프로젝트는 훈련 데이터와 다른 breaking change가 포함된 Next.js 버전을 사용한다.
> 코드를 작성하기 전에 반드시 `node_modules/next/dist/docs/` 의 관련 가이드를 먼저 읽을 것.

# 기술 스택

- **프레임워크**: Next.js 16.2.3 (App Router)
- **런타임**: React 19.2.4
- **언어**: TypeScript (strict mode)
- **스타일**: Tailwind CSS v4 (`@tailwindcss/postcss`)
- **린터**: ESLint 9 (`eslint-config-next`)

# 디렉토리 구조

```
src/
  app/          # App Router — 라우트, 레이아웃, 페이지
public/         # 정적 파일
node_modules/next/dist/docs/   # 이 버전의 공식 문서 (필독)
```

경로 별칭: `@/*` → `./src/*`

# 개발 명령어

```bash
npm run dev     # 개발 서버
npm run build   # 프로덕션 빌드
npm run start   # 프로덕션 서버
npm run lint    # ESLint 실행
```

# 코딩 규칙

- 새 코드를 작성하기 전에 `node_modules/next/dist/docs/` 문서를 확인할 것
- App Router 규칙을 따를 것 (Pages Router 사용 금지)
- Server Component가 기본값 — 클라이언트 기능이 필요할 때만 `"use client"` 추가
- Tailwind CSS v4 문법 사용 (v3 문법과 다를 수 있음)
