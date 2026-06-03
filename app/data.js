/* =========================================================
   샘플 데이터 (가상) — 강원도 개인소형화물협회
   today = 2026-06-02
   ========================================================= */
(function () {
  // 회원 미수금 명단
  // kind: 택배 | 개인 / assoc: 협회가입 / chargeType: 관리비 | 협회비
  // payments: [{date, months, amount, method}]
  const members = [
    { id: "M001", region: "춘천", carNo: "강원80배1024", name: "김영수", phone: "010-2841-7720", addr: "춘천시 동면 만천리 142",
      rrn: "560318-1******", birthDate: "1956-03-18", kind: "택배", assoc: false, certDate: "2025-09-05", joinDate: null,
      chargeType: "관리비", autopay: true,  payments: [{ date: "2026-03-05", months: 4, amount: 20000, method: "자동이체" }] },
    { id: "M002", region: "원주", carNo: "강원81배3391", name: "이준호", phone: "010-3320-1188", addr: "원주시 단계동 9-3",
      rrn: "880712-1******", birthDate: "1988-07-12", kind: "택배", assoc: false, certDate: "2025-11-22", joinDate: null,
      chargeType: "관리비", autopay: false, payments: [] },
    { id: "M003", region: "강릉", carNo: "강원82배5567", name: "박상민", phone: "010-7714-9032", addr: "강릉시 포남동 1123",
      rrn: "910226-1******", birthDate: "1991-02-26", kind: "택배", assoc: true, certDate: "2024-12-10", joinDate: "2025-01-15",
      chargeType: "협회비", autopay: true,  payments: [{ date: "2026-04-15", months: 10, amount: 100000, method: "자동이체" }] },
    { id: "M004", region: "춘천", carNo: "강원12아4408", name: "정미경", phone: "010-5028-3344", addr: "춘천시 후평동 78-2",
      rrn: "770904-2******", birthDate: "1977-09-04", kind: "개인", assoc: true, certDate: null, joinDate: "2025-06-20",
      chargeType: "협회비", autopay: false, payments: [{ date: "2025-12-20", months: 3, amount: 30000, method: "계좌이체" }] },
    { id: "M005", region: "동해", carNo: "강원15바2210", name: "최동근", phone: "010-9921-4087", addr: "동해시 천곡동 882",
      rrn: "521130-1******", birthDate: "1952-11-30", kind: "개인", assoc: true, certDate: null, joinDate: "2024-08-10",
      chargeType: "협회비", autopay: false, payments: [{ date: "2025-10-10", months: 8, amount: 80000, method: "계좌이체" }] },
    { id: "M006", region: "속초", carNo: "강원83배7781", name: "한경섭", phone: "010-4410-6655", addr: "속초시 조양동 1473",
      rrn: "631019-1******", birthDate: "1963-10-19", kind: "택배", assoc: true, certDate: "2025-02-14", joinDate: "2025-03-01",
      chargeType: "협회비", autopay: true,  payments: [{ date: "2026-06-01", months: 14, amount: 140000, method: "자동이체" }] },
    { id: "M007", region: "원주", carNo: "강원16사8830", name: "윤정아", phone: "010-2207-9911", addr: "원주시 무실동 442",
      rrn: "840521-2******", birthDate: "1984-05-21", kind: "개인", assoc: true, certDate: null, joinDate: "2025-09-12",
      chargeType: "협회비", autopay: false, payments: [] },
    { id: "M008", region: "삼척", carNo: "강원84배1199", name: "강태식", phone: "010-6680-3321", addr: "삼척시 정상동 77",
      rrn: "550708-1******", birthDate: "1955-07-08", kind: "택배", assoc: false, certDate: "2025-07-30", joinDate: null,
      chargeType: "관리비", autopay: false, payments: [{ date: "2026-01-30", months: 2, amount: 10000, method: "현금" }] },
    { id: "M009", region: "홍천", carNo: "강원17자5540", name: "임병철", phone: "010-3398-2204", addr: "홍천군 홍천읍 신장대리 88",
      rrn: "481203-1******", birthDate: "1948-12-03", kind: "개인", assoc: true, certDate: null, joinDate: "2024-05-05",
      chargeType: "협회비", autopay: true,  payments: [{ date: "2026-04-05", months: 18, amount: 100000, method: "자동이체" }] },
    { id: "M010", region: "강릉", carNo: "강원85배6612", name: "서동현", phone: "010-7752-1130", addr: "강릉시 교동 1820",
      rrn: "930417-1******", birthDate: "1993-04-17", kind: "택배", assoc: false, certDate: "2026-02-18", joinDate: null,
      chargeType: "관리비", autopay: false, payments: [], addedAt: "2026-06-01" },
    { id: "M011", region: "춘천", carNo: "강원86배2245", name: "오세훈", phone: "010-5519-7740", addr: "춘천시 석사동 502",
      rrn: "790628-1******", birthDate: "1979-06-28", kind: "택배", assoc: true, certDate: "2025-05-20", joinDate: "2025-06-05",
      chargeType: "협회비", autopay: false, payments: [{ date: "2026-01-05", months: 4, amount: 40000, method: "계좌이체" }] },
    { id: "M012", region: "평창", carNo: "강원18아3307", name: "노형석", phone: "010-2284-6610", addr: "평창군 대화면 대화리 311",
      rrn: "660915-1******", birthDate: "1966-09-15", kind: "개인", assoc: true, certDate: null, joinDate: "2025-11-10",
      chargeType: "협회비", autopay: false, payments: [] },
    { id: "M013", region: "원주", carNo: "강원87배9908", name: "배수진", phone: "010-8830-2217", addr: "원주시 명륜동 220",
      rrn: "820310-2******", birthDate: "1982-03-10", kind: "택배", assoc: false, certDate: "2025-12-12", joinDate: null,
      chargeType: "관리비", autopay: true,  payments: [{ date: "2026-05-12", months: 5, amount: 25000, method: "자동이체" }] },
    { id: "M014", region: "정선", carNo: "강원19바4471", name: "황규백", phone: "010-3361-8800", addr: "정선군 정선읍 봉양리 55",
      rrn: "501122-1******", birthDate: "1950-11-22", kind: "개인", assoc: true, certDate: null, joinDate: "2025-07-01",
      chargeType: "협회비", autopay: false, payments: [] },
    { id: "M015", region: "속초", carNo: "강원88배3320", name: "문재호", phone: "010-9047-1122", addr: "속초시 교동 770",
      rrn: "870804-1******", birthDate: "1987-08-04", kind: "택배", assoc: true, certDate: "2024-10-01", joinDate: "2024-11-18",
      chargeType: "협회비", autopay: true,  payments: [{ date: "2026-05-18", months: 18, amount: 180000, method: "자동이체" }] },
    { id: "M016", region: "철원", carNo: "강원20사2218", name: "신유리", phone: "010-2230-5566", addr: "철원군 갈말읍 신철원리 401",
      rrn: "950715-2******", birthDate: "1995-07-15", kind: "개인", assoc: true, certDate: null, joinDate: "2026-01-25",
      chargeType: "협회비", autopay: false, payments: [] },
    { id: "M017", region: "강릉", carNo: "강원89배7740", name: "권성호", phone: "010-7781-9900", addr: "강릉시 옥천동 118",
      rrn: "540226-1******", birthDate: "1954-02-26", kind: "택배", assoc: true, certDate: "2025-01-10", joinDate: "2025-02-08",
      chargeType: "협회비", autopay: false, payments: [{ date: "2025-09-08", months: 7, amount: 35000, method: "계좌이체" }] },
    { id: "M018", region: "동해", carNo: "강원90배5530", name: "장미숙", phone: "010-3392-7781", addr: "동해시 발한동 220",
      rrn: "720618-2******", birthDate: "1972-06-18", kind: "택배", assoc: false, certDate: "2025-10-25", joinDate: null,
      chargeType: "관리비", autopay: false, payments: [] },
    { id: "M019", region: "춘천", carNo: "강원21자6650", name: "조한길", phone: "010-6604-3318", addr: "춘천시 효자동 330",
      rrn: "890127-1******", birthDate: "1989-01-27", kind: "개인", assoc: true, certDate: null, joinDate: "2025-04-30",
      chargeType: "협회비", autopay: true,  payments: [{ date: "2026-06-02", months: 12, amount: 120000, method: "자동이체" }] },
    { id: "M020", region: "홍천", carNo: "강원91배8821", name: "유태경", phone: "010-2218-9043", addr: "홍천군 화촌면 야시대리 12",
      rrn: "830902-1******", birthDate: "1983-09-02", kind: "택배", assoc: false, certDate: "2026-01-08", joinDate: null,
      chargeType: "관리비", autopay: false, payments: [], addedAt: "2026-06-02" },
    { id: "M021", region: "양양", carNo: "강원22아1140", name: "정미경", phone: "010-5582-3301", addr: "양양군 양양읍 남문리 88",
      rrn: "910503-2******", birthDate: "1991-05-03", kind: "개인", assoc: true, certDate: null, joinDate: "2025-10-20",
      chargeType: "협회비", autopay: false, payments: [] },
    { id: "M022", region: "원주", carNo: "강원92배4419", name: "백현우", phone: "010-7740-2293", addr: "원주시 일산동 55",
      rrn: "530811-1******", birthDate: "1953-08-11", kind: "택배", assoc: true, certDate: "2024-09-15", joinDate: "2024-10-20",
      chargeType: "협회비", autopay: false, payments: [{ date: "2025-12-20", months: 11, amount: 55000, method: "계좌이체" }] },
  ];

  // 통장 업로드용 — 농협 거래내역 (가상)
  // matchType: auto | manual | review | misc(자격증명)
  const bankRows = [
    { id: "T1", date: "2026-06-01", depositor: "이준호", amount: 10000 },   // auto (M002 관리비 2개월치? 금액으로 판단X)
    { id: "T2", date: "2026-06-01", depositor: "윤정아", amount: 20000 },   // auto (M007)
    { id: "T3", date: "2026-06-01", depositor: "정미경", amount: 30000 },   // review (동명이인 M004, M021)
    { id: "T4", date: "2026-06-02", depositor: "강태식", amount: 15000 },   // auto (M008)
    { id: "T5", date: "2026-06-02", depositor: "노형석", amount: 30000 },   // auto (M012)
    { id: "T6", date: "2026-06-02", depositor: "김재원", amount: 35000 },   // misc: 자격증명(배) 30,000 + 관리비선납 5,000
    { id: "T7", date: "2026-06-02", depositor: "황규백", amount: 50000 },   // auto (M014)
    { id: "T8", date: "2026-06-02", depositor: "(주)대성물류", amount: 600000 }, // 가수금 (출처불명)
    { id: "T9", date: "2026-06-02", depositor: "임대일", amount: 450000 },  // 잡수입 월세
    { id: "T10", date: "2026-06-02", depositor: "신유리", amount: 10000 },  // auto (M016)
  ];

  // 자격증명 발급 명단 (잡수입-수수료 매칭용)
  const certList = ["김재원", "한도윤", "오민석"];

  // 추심대상 목록 (폐업·탈퇴·양도 후 미수금 잔액 보유)
  const collections = [
    { id: "C1", region: "원주", carNo: "강원79배0021", name: "고재만", phone: "010-2231-7780",
      due: 80000, account: "협회비", months: 8, reason: "폐지(전체)", endDate: "2026-03-18", status: "연락중",
      logs: [
        { date: "2026-03-20", text: "1차 전화 — 부재중, 문자 발송", muted: true },
        { date: "2026-04-02", text: "통화 완료 — 4월 중 분납 약속", muted: false },
      ] },
    { id: "C2", region: "강릉", carNo: "강원11아9980", name: "마동석", phone: "010-6650-3312",
      due: 40000, account: "협회비", months: 4, reason: "탈퇴", endDate: "2026-02-28", status: "연락불가",
      logs: [{ date: "2026-03-05", text: "추심대상 자동 이동 (협회비 잔액 4개월)", muted: true }] },
    { id: "C3", region: "춘천", carNo: "강원77배5512", name: "남기훈", phone: "010-3308-9921",
      due: 55000, account: "협회비", months: 5, reason: "양도", endDate: "2026-01-15", status: "분납중",
      logs: [
        { date: "2026-01-16", text: "양도 처리 — 양수인 신규 등록 완료, 잔액 추심 이동", muted: true },
        { date: "2026-02-10", text: "통화 — 매월 2만원 분납 합의", muted: false },
        { date: "2026-03-12", text: "1차 분납 20,000원 입금 확인", muted: false },
      ] },
    { id: "C4", region: "동해", carNo: "강원13바3340", name: "표지훈", phone: "010-9920-1187",
      due: 25000, account: "관리비", months: 5, reason: "관리비폐지", endDate: "2026-04-10", status: "연락불가",
      logs: [{ date: "2026-04-11", text: "추심대상 자동 이동 (관리비 잔액 5개월)", muted: true }] },
  ];

  // 월별 변동 현황 (부과대수 대체)
  const monthly = [
    { month: "2026-01", 신규: 6, 폐지: 2, 양도: 1, 이관: 1 },
    { month: "2026-02", 신규: 4, 폐지: 3, 양도: 0, 이관: 2 },
    { month: "2026-03", 신규: 8, 폐지: 1, 양도: 2, 이관: 1 },
    { month: "2026-04", 신규: 5, 폐지: 2, 양도: 1, 이관: 0 },
    { month: "2026-05", 신규: 7, 폐지: 1, 양도: 0, 이관: 3 },
    { month: "2026-06", 신규: 2, 폐지: 0, 양도: 1, 이관: 1 },
  ];

  // 폐업·변경 이력 (closure_arrears 관점) — 추심대상/완납종결 모두 포함
  const closureEvents = [
    { id: "E1", date: "2026-03-18", carNo: "강원79배0021", name: "고재만", eventType: "폐업", remaining: 80000, mgmtNo: "GW-260318-021", status: "추심대상", memo: "폐지(전체)" },
    { id: "E2", date: "2026-02-28", carNo: "강원1199", name: "마동석", eventType: "폐업", remaining: 40000, mgmtNo: "GW-260228-998", status: "추심대상", memo: "탈퇴" },
    { id: "E3", date: "2026-01-15", carNo: "강원77배5512", name: "남기훈", eventType: "양도", remaining: 55000, mgmtNo: "GW-260115-512", status: "추심대상", memo: "양수인 신규등록 완료" },
    { id: "E4", date: "2026-04-10", carNo: "강원13바3340", name: "표지훈", eventType: "폐업", remaining: 25000, mgmtNo: "GW-260410-340", status: "추심대상", memo: "관리비폐지" },
    { id: "E5", date: "2026-05-02", carNo: "강원95배1180", name: "지성한", eventType: "폐업", remaining: 0, mgmtNo: "GW-260502-180", status: "완납종결", memo: "완납 후 폐업" },
    { id: "E6", date: "2026-04-22", carNo: "강원26아7740", name: "구본승", eventType: "이관", remaining: 0, mgmtNo: "GW-260422-740", status: "완납종결", memo: "타 지역 이관" },
    { id: "E7", date: "2026-03-30", carNo: "강원96배2230", name: "라미란", eventType: "양도", remaining: 0, mgmtNo: "GW-260330-230", status: "완납종결", memo: "양도, 잔액 없음" },
  ];

  // 예정자 (신규등록 트리거 데모용)
  const pending = [
    { id: "P1", region: "춘천", carNo: "강원93배0055", name: "한도윤", phone: "010-2240-5081", addr: "춘천시 퇴계동 901",
      rrn: "900215-1******", birthDate: "1990-02-15", suggestKind: "택배" },
    { id: "P2", region: "원주", carNo: "강원24아7712", name: "오민석", phone: "010-7781-2240", addr: "원주시 반곡동 33",
      rrn: "550830-1******", birthDate: "1955-08-30", suggestKind: "개인" },
  ];

  window.DB = { members, bankRows, certList, collections, closureEvents, monthly, pending };
})();
