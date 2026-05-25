# 상담 예약 사이트 - Supabase/배포 준비 버전

## 1. Supabase 테이블 만들기
Supabase 프로젝트 생성 후 SQL Editor에서 `supabase.sql` 내용을 실행합니다.

## 2. 백엔드 로컬 실행
`backend/.env.example` 파일을 복사해서 `backend/.env` 파일을 만들고 값을 채웁니다.

```bash
cd backend
npm install
npm run dev
```

## 3. 프론트엔드 로컬 실행
`frontend/.env.example` 파일을 복사해서 `frontend/.env` 파일을 만듭니다.

```bash
cd frontend
npm install
npm run dev
```

## 4. Render 배포 시 백엔드 설정
- Root Directory: backend
- Build Command: npm install
- Start Command: npm start
- Environment Variables:
  - SUPABASE_URL
  - SUPABASE_SERVICE_ROLE_KEY
  - FRONTEND_URL = Netlify 주소

## 5. Netlify 배포 시 프론트엔드 설정
- Base directory: frontend
- Build command: npm run build
- Publish directory: frontend/dist
- Environment Variables:
  - VITE_API_URL = Render 백엔드 주소

## 중요
`SUPABASE_SERVICE_ROLE_KEY`는 절대 프론트엔드에 넣으면 안 됩니다.
이 키는 backend/.env 또는 Render 환경변수에만 넣어야 합니다.
