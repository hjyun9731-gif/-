/* =========================================================
   계산 엔진 — 미납개월수 / 미수금 / 70세 감면 / 부과 시작일
   (명세서 2.2 ~ 2.4 기준)
   ========================================================= */
(function () {
  const TODAY = new Date(2026, 5, 2); // 2026-06-02 (월: 0-index → 5 = 6월)
  window.TODAY = TODAY;

  function parseDate(s) {
    if (s instanceof Date) return s;
    const [y, m, d] = s.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function fmtDate(d) {
    d = parseDate(d);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  // 익월 동일 날짜 (예: 05-05 → 06-05)
  function addMonthSameDay(d, n = 1) {
    d = parseDate(d);
    return new Date(d.getFullYear(), d.getMonth() + n, d.getDate());
  }

  // 부과 시작일: 관리비=자격증명발급일 익월, 협회비=가입일 익월
  function chargeStart(m) {
    if (m.chargeType === "관리비") return addMonthSameDay(m.certDate, 1);
    if (m.chargeType === "협회비") return addMonthSameDay(m.joinDate, 1);
    return null;
  }

  // 주민번호 앞자리 → 만 나이 (해당 연도 기준)
  function ageOf(m, year = TODAY.getFullYear()) {
    const b = parseDate(m.birthDate);
    let age = year - b.getFullYear();
    // 해당 연도 기준 만 나이: 생일 지났는지 무관하게 연도 기준(명세 "해당 연도 기준 만 70세")
    return age;
  }
  function is70(m, year = TODAY.getFullYear()) {
    return m.chargeType === "협회비" && ageOf(m, year) >= 70;
  }

  // 월 부과금액 (70세 감면 반영)
  function monthlyAmount(m, year = TODAY.getFullYear()) {
    if (m.chargeType === "관리비") return 5000; // 나이 무관 고정
    if (m.chargeType === "협회비") return is70(m, year) ? 5000 : 10000;
    return 0;
  }

  // 부과 시작일~오늘까지 부과일(매월 동일일)이 지난 횟수
  function chargeOccurrences(m, today = TODAY) {
    const start = chargeStart(m);
    if (!start) return 0;
    if (today < start) return 0;
    let months =
      (today.getFullYear() - start.getFullYear()) * 12 +
      (today.getMonth() - start.getMonth());
    if (today.getDate() < start.getDate()) months -= 1;
    return months + 1;
  }

  function paidMonths(m) {
    return (m.payments || []).reduce((s, p) => s + (p.months || 0), 0);
  }
  function unpaidMonths(m, today = TODAY) {
    return Math.max(0, chargeOccurrences(m, today) - paidMonths(m));
  }
  function dueAmount(m, today = TODAY) {
    if (m.dueOverride != null) return m.dueOverride;
    return unpaidMonths(m, today) * monthlyAmount(m, today.getFullYear());
  }
  function sameMonth(dateStr, ref = TODAY) {
    if (!dateStr) return false;
    const d = parseDate(dateStr);
    return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
  }
  function lastPayDate(m) {
    const ds = (m.payments || []).map((p) => p.date).sort();
    return ds.length ? ds[ds.length - 1] : null;
  }

  function won(n) {
    return (n || 0).toLocaleString("ko-KR") + "원";
  }
  function wonNum(n) {
    return (n || 0).toLocaleString("ko-KR");
  }

  window.CALC = {
    TODAY, parseDate, fmtDate, addMonthSameDay, chargeStart,
    ageOf, is70, monthlyAmount, chargeOccurrences, paidMonths,
    unpaidMonths, dueAmount, lastPayDate, won, wonNum, sameMonth,
  };
})();
