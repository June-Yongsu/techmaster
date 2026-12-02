# 연수 자료실 3안 (Zoom 진행용 다크 앱) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 패들렛 내용을 그대로 담은 다크 테마 섹션 타일형 연수 앱(3안)을 만들고, 모든 앱의 "연수 앱" 링크를 3안 주소로 교체한다.

**Architecture:** `padlet-2026-12-03/studio.html` 단일 파일. DATA, SLIDES 는 기존 index.html 에서 추출한 공유 블록을 그대로 주입. 해시 라우팅(`#home`, `#s-<id>`, `#p-<id>-<n>`)으로 홈, 섹션, 게시글 포커스 화면을 전환.

**Tech Stack:** HTML, CSS, 바닐라 JS, Google Fonts. 검증은 Playwright(Chromium).

**Spec:** `docs/superpowers/specs/2026-12-02-zoom-training-app-v3-design.md`

## Global Constraints
- 섹션 8개, 게시글 40개의 순서와 문구는 패들렛 원본(`pad/w2.json`, sort_index 내림차순)과 동일
- 다크 단일 테마, 시스템 설정과 무관
- 강의 도구는 기본 숨김
- 사용자 대상 문구에 가운데 점(U+00B7) 사용 금지
- 외부 이미지 사용 불가, 사이트 표식은 머리글자 배지

## Review Focus
- 포커스 화면에서 섹션 첫/마지막 게시글에서 ←/→: 범위 밖으로 넘어가지 않음
- 검색어 입력 중 단축키: 입력창에서는 단축키가 동작하지 않음
- 휴대폰 폭 390px: 가로 스크롤 없음, 포커스 화면이 화면 안에 들어옴
- 제목 없는 게시글: "(제목 없음) 강사 소개 사진" 으로 표시
- 아티팩트 iframe 에서 링크 복사: 아티팩트 주소 기반 링크 생성

---

### Task 1: 화면 골격과 다크 디자인 (홈, 섹션, 포커스)

**Files:**
- Create: `padlet-2026-12-03/studio.html` (템플릿 + 공유 데이터 주입)
- Test: `scratchpad/studio-test.js` (Playwright)

**Interfaces:**
- Produces: `route()`, `openPost(sectionId, index)`, `closePost()`, 전역 `DATA`, `SLIDES`

- [ ] Step 1: 테스트 작성. 각 섹션 `#s-<id>` 의 카드 제목 순서가 원본과 같음, 홈 타일 8개, `#p-basic-0` 에서 ArrowRight 2번 후 제목이 3번째 게시글, 첫 게시글에서 ArrowLeft 는 그대로, 390px 에서 `scrollWidth <= innerWidth`, 페이지 오류 0
- [ ] Step 2: 실행해 실패 확인 (`node studio-test.js` → 파일 없음)
- [ ] Step 3: frontend-design 지침으로 디자인 결정 후 studio.html 구현
- [ ] Step 4: 테스트 통과 확인, 데스크톱 1920 과 휴대폰 390 스크린샷 1회 확인
- [ ] Step 5: 커밋

### Task 2: 숨김 강의 도구

**Files:** Modify `padlet-2026-12-03/studio.html`

- [ ] Step 1: 테스트 추가. 로드 시 도구 막대 숨김, 토글 버튼이나 `` ` `` 키로 표시, 검색창 포커스 중 `t` 입력 시 타이머가 열리지 않음, 타이머 1분 시작 후 2초 뒤 `00:58`
- [ ] Step 2: 2안의 타이머, 휴식 화면, 큰 포인터, 링크 복사, 큰 글씨를 이식
- [ ] Step 3: 테스트 통과 확인 후 커밋

### Task 3: 게시와 링크 교체

- [ ] Step 1: studio.html 을 아티팩트로 게시해 주소 확보
- [ ] Step 2: index.html, workbook.html, studio.html 의 "연수 앱" 링크를 새 주소 `#home` 으로 교체, 세 아티팩트 재게시
- [ ] Step 3: grep 으로 세 파일 모두 새 주소 1건 확인, 커밋 및 푸시
