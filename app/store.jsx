/* =========================================================
   데이터 스토어 — 전역 상태 + 액션
   ========================================================= */
const DataCtx = React.createContext(null);

function DataProvider({ children }) {
  const [members, setMembers] = useState(() => DB.members.map((m) => ({ ...m, payments: [...m.payments] })));
  const [collections, setCollections] = useState(() => DB.collections.map((c) => ({ ...c, logs: [...c.logs] })));
  const [pending, setPending] = useState(() => [...DB.pending]);
  const [monthly, setMonthly] = useState(() => DB.monthly.map((m) => ({ ...m })));
  const [miscIncome, setMiscIncome] = useState([]); // 잡수입
  const [suspense, setSuspense] = useState([]);      // 가수금
  const [closureEvents, setClosureEvents] = useState(() => DB.closureEvents.map((c) => ({ ...c }))); // 폐업·변경 이력
  const certList = DB.certList;

  // 납부 처리 — 미납개월 차감 / 최근납부일 갱신
  const addPayment = useCallback((memberId, pay) => {
    setMembers((ms) => ms.map((m) =>
      m.id === memberId ? { ...m, payments: [...m.payments, pay] } : m));
  }, []);

  // 신규 등록 → 미수금 명단 자동 추가
  const registerMember = useCallback((rec) => {
    setMembers((ms) => [{ ...rec, payments: [], addedAt: CALC.fmtDate(CALC.TODAY) }, ...ms]);
    setPending((ps) => ps.filter((p) => p.id !== rec._pendingId));
    setMonthly((mm) => mm.map((x) => x.month === "2026-06" ? { ...x, 신규: x.신규 + 1 } : x));
  }, []);

  // 미수금액 직접 수정 (override + 사유)
  const adjustDue = useCallback((memberId, amount, memo) => {
    setMembers((ms) => ms.map((m) =>
      m.id === memberId ? { ...m, dueOverride: amount, dueMemo: memo } : m));
  }, []);

  // 폐업·탈퇴·양도 → 명단 제거 + 이력 기록 + 잔액 있으면 추심대상
  const moveToCollection = useCallback((memberId, reason, endDate) => {
    setMembers((ms) => {
      const m = ms.find((x) => x.id === memberId);
      if (m) {
        const due = CALC.dueAmount(m);
        const evType = reason === "양도" ? "양도" : (reason === "등록이관" || reason === "이전전입") ? "이관" : "폐업";
        const mgmtNo = "GW-" + endDate.replace(/-/g, "").slice(2) + "-" + memberId.slice(-3);
        setClosureEvents((es) => [{
          id: "E" + Date.now(), date: endDate, carNo: m.carNo, name: m.name,
          eventType: evType, remaining: due, mgmtNo,
          status: due > 0 ? "추심대상" : "완납종결",
          memo: reason,
        }, ...es]);
        if (due > 0) {
          setCollections((cs) => [{
            id: "C" + Date.now(), region: m.region, carNo: m.carNo, name: m.name,
            phone: m.phone, due, account: m.chargeType, months: CALC.unpaidMonths(m),
            reason, endDate, status: "연락중", lastPay: CALC.lastPayDate(m),
            logs: [{ date: endDate, text: `추심대상 자동 이동 (${m.chargeType} 잔액 ${CALC.unpaidMonths(m)}개월)`, muted: true }],
          }, ...cs]);
        }
      }
      return ms.map((x) => x.id === memberId ? { ...x, ended: true, endReason: reason } : x);
    });
    const reasonMap = { "관리비폐지": "폐지", "폐지(전체)": "폐지", "탈퇴": "폐지", "양도": "양도" };
    const key = reasonMap[reason] || "폐지";
    setMonthly((mm) => mm.map((x) => x.month === "2026-06" ? { ...x, [key]: (x[key] || 0) + 1 } : x));
  }, []);

  // 추심 납부 처리 (부분/전액)
  const payCollection = useCallback((colId, amount, date, memo) => {
    let carNo = null, fullyPaid = false;
    setCollections((cs) => cs.map((c) => {
      if (c.id !== colId) return c;
      carNo = c.carNo;
      const remain = Math.max(0, c.due - amount);
      fullyPaid = remain === 0;
      return { ...c, due: remain, lastPay: date,
        status: remain === 0 ? "완납" : "분납중",
        logs: [...c.logs, { date, text: `납부 ${CALC.won(amount)} 입금 확인${memo ? " · " + memo : ""}${remain === 0 ? " — 완납" : ` · 잔액 ${CALC.won(remain)}`}`, muted: false }] };
    }));
    if (fullyPaid && carNo) {
      setClosureEvents((es) => es.map((e) => e.carNo === carNo ? { ...e, remaining: 0, status: "완납종결" } : e));
    } else if (carNo) {
      setClosureEvents((es) => es.map((e) => e.carNo === carNo ? { ...e, remaining: Math.max(0, e.remaining - amount) } : e));
    }
  }, []);

  const addCollectionLog = useCallback((colId, log) => {
    setCollections((cs) => cs.map((c) =>
      c.id === colId ? { ...c, logs: [...c.logs, log], status: log.status || c.status } : c));
  }, []);

  const completeCollection = useCallback((colId) => {
    let carNo = null;
    setCollections((cs) => cs.map((c) => {
      if (c.id !== colId) return c;
      carNo = c.carNo;
      return { ...c, status: "완납", due: 0,
        logs: [...c.logs, { date: CALC.fmtDate(CALC.TODAY), text: "완납 처리 — 추심 종료", muted: false }] };
    }));
    if (carNo) setClosureEvents((es) => es.map((e) => e.carNo === carNo ? { ...e, remaining: 0, status: "완납종결" } : e));
  }, []);

  const addMisc = useCallback((rec) => setMiscIncome((a) => [rec, ...a]), []);
  const addSuspense = useCallback((rec) => setSuspense((a) => [rec, ...a]), []);

  const liveMembers = members.filter((m) => !m.ended);

  const value = {
    members, liveMembers, collections, pending, monthly, miscIncome, suspense, closureEvents, certList,
    addPayment, registerMember, adjustDue, moveToCollection, addCollectionLog, completeCollection,
    payCollection, addMisc, addSuspense,
  };
  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}
function useStore() { return React.useContext(DataCtx); }

Object.assign(window, { DataProvider, DataCtx, useStore });
