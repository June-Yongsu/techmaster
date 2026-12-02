#!/usr/bin/env python3
"""국어 세특 기계 점검 스크립트.

금지 표현, 가운데점, 과거형 종결, 줄바꿈, 자수, NEIS 바이트, 어미 편중을 검사함.
NEIS 바이트 기준: 한글 등 비ASCII 3바이트, ASCII 1바이트, 줄바꿈 2바이트.
"""
import argparse
import re
import sys
from collections import Counter

NEIS_BYTE_LIMIT = 1500

BANNED_CHARS = ["·", "•", "・"]

BANNED_PATTERNS = {
    "감상/내면": [r"감동을 받", r"라고 느[끼낌]", r"을 느[끼낌]", r"를 느[끼낌]", r"깨달[음았]", r"고민함",
              r"와닿", r"울림을 받"],
    "인지 서술": [r"[을를] 배움", r"알게 됨", r"[을를] 이해함", r"습득함"],
    "의지/태도": [r"흥미를 가", r"관심을 보", r"다짐함", r"하고 싶"],
    "추상 마무리": [r"역량을 (갖춤|키움|함양|구체화)", r"함양함", r"소양을 쌓", r"기반을 마련", r"문해력이 향상"],
    "padding": [r"적극적으로 참여", r"성실히 수행", r"꾸준히 보임", r"활동 전반에 걸쳐", r"처음부터 끝까지"],
    "평가 수식어(지양)": [r"뛰어난", r"탁월한", r"우수한", r"풍부한 감수성", r"깊이 있는 이해", r"수준 높은",
                   r"남다른"],
    "인칭 주어": [r"학생은", r"본인은"],
    "지시어 시작": [r"^(본|이번) (활동|수업)에서"],
    "영어/상품명": [r"\bAI\b", r"ChatGPT", r"챗GPT", r"유튜브", r"패들렛", r"피드백", r"프레젠테이션"],
}

PAST_TENSE = [r"하였음", r"했음", r"였음", r"[았었]음", r"했다", r"하였다", r"[았었]다\."]


def neis_bytes(s: str) -> int:
    total = 0
    for ch in s:
        if ch == "\n":
            total += 2
        elif ord(ch) < 128:
            total += 1
        else:
            total += 3
    return total


def endings(s: str):
    sents = [x.strip() for x in re.split(r"(?<=[함임음])\.\s*", s) if x.strip()]
    result = []
    for x in sents:
        m = re.search(r"(\S+)$", x)
        if m:
            result.append(m.group(1)[-3:])
    return result


def check(text: str, lo: int, hi: int):
    issues = []
    n = len(text)
    b = neis_bytes(text)
    if n < lo or n > hi:
        issues.append(f"[자수] {n}자 (참고 범위 {lo}~{hi})")
    if b > NEIS_BYTE_LIMIT:
        issues.append(f"[바이트 초과] {b}바이트 > {NEIS_BYTE_LIMIT}")
    for c in BANNED_CHARS:
        if c in text:
            issues.append(f"[가운데점] '{c}' {text.count(c)}건")
    if "\n" in text.strip():
        issues.append("[줄바꿈] 한 문단이어야 함")
    for cat, pats in BANNED_PATTERNS.items():
        for p in pats:
            for m in re.finditer(p, text):
                issues.append(f"[{cat}] '{m.group(0)}'")
    for p in PAST_TENSE:
        for m in re.finditer(p, text):
            issues.append(f"[과거형] '{m.group(0)}'")
    if len(re.findall(r"[가-힣]+, [가-힣]+, [가-힣]+ 등", text)) > 1:
        issues.append("[나열] 'A, B, C 등' 패턴 2회 이상")
    ends = endings(text)
    if len(ends) >= 4:
        top, cnt = Counter(ends).most_common(1)[0]
        if cnt / len(ends) > 0.5:
            issues.append(f"[어미 편중] '{top}' {cnt}/{len(ends)}문장")
    return n, b, issues


def load_rows(path: str, col: str):
    if path.lower().endswith((".xlsx", ".xlsm")):
        import openpyxl
        ws = openpyxl.load_workbook(path, data_only=True).active
        rows = list(ws.iter_rows(values_only=True))
        header = [str(h).strip() if h is not None else "" for h in rows[0]]
        idx = header.index(col)
        return [(i + 2, r[idx]) for i, r in enumerate(rows[1:])]
    import csv
    with open(path, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        return [(i + 2, r.get(col)) for i, r in enumerate(reader)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--text")
    ap.add_argument("--file")
    ap.add_argument("--col", default="세특내용")
    ap.add_argument("--min", type=int, default=450)
    ap.add_argument("--max", type=int, default=500)
    a = ap.parse_args()

    targets = []
    if a.text is not None:
        targets = [("입력", a.text)]
    elif a.file:
        targets = [(f"{r}행", v) for r, v in load_rows(a.file, a.col)]
    else:
        targets = [("stdin", sys.stdin.read())]

    fail = 0
    all_starts = []
    for label, v in targets:
        if not v or not str(v).strip():
            print(f"{label}: (공란)")
            continue
        v = str(v).strip()
        all_starts.append(v[:12])
        n, b, issues = check(v, a.min, a.max)
        status = "통과" if not issues else "점검 필요"
        print(f"{label}: {n}자 / {b}바이트 / {status}")
        for i in issues:
            print(f"   - {i}")
        hard = [i for i in issues if not i.startswith(("[자수]", "[평가 수식어(지양)]"))]
        fail += bool(hard)

    if len(all_starts) >= 7:
        top, cnt = Counter(all_starts).most_common(1)[0]
        if cnt / len(all_starts) > 0.15:
            print(f"\n[시작 문구 반복] '{top}…' {cnt}/{len(all_starts)}명 (15% 초과)")
            fail += 1

    print(f"\n필수 수정 대상: {fail}건 (자수, 지양 수식어는 참고 표기)")
    sys.exit(1 if fail else 0)


if __name__ == "__main__":
    main()
