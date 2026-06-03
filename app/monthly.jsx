/* =========================================================
   월별 변동 현황 (부과대수 대체) + 잡수입/가수금 요약
   ========================================================= */
function MonthlyView() {
  const { monthly, miscIncome, suspense, liveMembers } = useStore();
  const toast = useToast();
  const [openMenu, setOpenMenu] = useState(null);
  const max = Math.max(...monthly.map((m) => m.신규 + m.폐지 + m.양도 + m.이관), 1);
  const colors = { 신규: "var(--green)", 폐지: "var(--red)", 양도: "var(--violet)", 이관: "var(--blue)" };
  const sum = (k) => monthly.reduce((s, m) => s + m[k], 0);

  const exportMonth = (monthStr, scope) => {
    const ref = CALC.parseDate(monthStr + "-01");
    let list = liveMembers.filter((m) => m.chargeType);
    if (scope === "new") {
      list = list.filter((m) => {
        const d = m.chargeType === "관리비" ? m.certDate : m.joinDate;
        return d && CALC.sameMonth(d, ref);
      });
    }
    const rows = list.map((m) => ({
      지역: m.region, 차량번호: m.carNo, 계정: m.chargeType,
      성명: m.name, 월부과금액: CALC.monthlyAmount(m),
    }));
    const label = scope === "new" ? "신규" : "부과전체";
    const fname = `미수금_${monthStr}_${label}`;
    if (window.XLSX && rows.length) {
      const ws = XLSX.utils.json_to_sheet(rows, { header: ["지역", "차량번호", "계정", "성명", "월부과금액"] });
      ws["!cols"] = [{ wch: 8 }, { wch: 16 }, { wch: 8 }, { wch: 10 }, { wch: 12 }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, monthStr);
      XLSX.writeFile(wb, fname + ".xlsx");
      toast(`${fname}.xlsx 다운로드 (${rows.length}명)`, "download");
    } else if (rows.length) {
      const header = ["지역", "차량번호", "계정", "성명", "월부과금액"];
      const csv = "\uFEFF" + [header.join(",")].concat(rows.map((r) => header.map((h) => r[h]).join(","))).join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      a.download = fname + ".csv"; a.click();
      toast(`${fname} 다운로드 (${rows.length}명)`, "download");
    } else {
      toast("해당 조건에 맞는 회원이 없습니다", "alert");
    }
    setOpenMenu(null);
  };

  return (
    <div className="content--narrow" onClick={() => setOpenMenu(null)}>
      <div className="kpis">
        {["신규", "폐지", "양도", "이관"].map((k) => (
          <div className="kpi" key={k}>
            <div className="kpi__ico" style={{ background: "var(--surface-2)", color: colors[k] }}>
              <span style={{ width: 13, height: 13, borderRadius: 4, background: colors[k] }}></span></div>
            <div className="kpi__label">{k} (6개월 누계)</div>
            <div className="kpi__val tnum">{sum(k)}<small>건</small></div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card__head">
          <Icon name="trend" size={17} style={{ color: "var(--accent)" }} />
          <div><h3>월별 변동 현황</h3><div className="sub">부과대수 엑셀을 대체 — 등록 시 자동 집계</div></div>
          <div style={{ flex: 1 }}></div>
          <div className="flex" style={{ gap: 14 }}>
            {Object.entries(colors).map(([k, c]) => (
              <span key={k} className="flex" style={{ gap: 5, fontSize: 12, color: "var(--ink-2)" }}>
                <span style={{ width: 9, height: 9, borderRadius: 3, background: c }}></span>{k}</span>
            ))}
          </div>
        </div>
        <div style={{ padding: "10px 18px 18px" }}>
          {monthly.map((m) => {
            const t = m.신규 + m.폐지 + m.양도 + m.이관;
            return (
              <div className="barrow" key={m.month}>
                <div className="barrow__label">{m.month.replace("2026-", "") + "월"}</div>
                <div className="barrow__track">
                  {["신규", "폐지", "양도", "이관"].map((k) => m[k] > 0 && (
                    <div key={k} className="barseg" style={{ background: colors[k], width: `${(m[k] / max) * 100}%` }}>{m[k]}</div>
                  ))}
                </div>
                <div className="muted tnum" style={{ width: 40, textAlign: "right", fontSize: 12.5 }}>{t}건</div>
                <div className="xlmenu" onClick={(e) => e.stopPropagation()}>
                  <button className="btn btn--ghost btn--sm" onClick={() => setOpenMenu(openMenu === m.month ? null : m.month)}>
                    <Icon name="download" size={13} />엑셀<Icon name="chevD" size={12} /></button>
                  {openMenu === m.month && (
                    <div className="xlmenu__pop">
                      <button onClick={() => exportMonth(m.month, "all")}><Icon name="list" size={14} />부과 대상 전체</button>
                      <button onClick={() => exportMonth(m.month, "new")}><Icon name="userplus" size={14} />해당월 신규만</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="sect-h"><h2>이번달 다운로드</h2><div className="ln"></div>
        <button className="btn btn--ghost btn--sm" onClick={() => exportMonth("2026-06", "all")}>
          <Icon name="download" size={14} />2026-06 전체 엑셀</button></div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="card__head"><Icon name="receipt" size={16} style={{ color: "var(--yellow-ink)" }} />
            <h3>잡수입</h3><div style={{ flex: 1 }}></div>
            <span className="muted" style={{ fontSize: 12 }}>{miscIncome.length}건</span></div>
          <div style={{ padding: miscIncome.length ? 0 : 8 }}>
            {miscIncome.length === 0
              ? <Empty icon="receipt" title="잡수입 없음" desc="통장 업로드에서 수동지정 시 집계됩니다." />
              : <table className="dt"><tbody>{miscIncome.map((r) => (
                  <tr key={r.id}><td className="cell-name">{r.name}</td>
                    <td><span className="badge badge--yellow">{r.type}</span></td>
                    <td className="num cell-amt tnum">{CALC.wonNum(r.amount)}</td></tr>
                ))}</tbody></table>}
          </div>
        </div>
        <div className="card">
          <div className="card__head"><Icon name="wallet" size={16} style={{ color: "var(--violet-ink)" }} />
            <h3>가수금</h3><div style={{ flex: 1 }}></div>
            <span className="muted" style={{ fontSize: 12 }}>{suspense.length}건</span></div>
          <div style={{ padding: suspense.length ? 0 : 8 }}>
            {suspense.length === 0
              ? <Empty icon="wallet" title="가수금 없음" desc="출처 불명 입금이 임시 보류됩니다." />
              : <table className="dt"><tbody>{suspense.map((r) => (
                  <tr key={r.id}><td className="cell-name">{r.name}</td>
                    <td className="muted" style={{ fontSize: 12 }}>{r.reason || "출처 확인중"}</td>
                    <td className="num cell-amt tnum">{CALC.wonNum(r.amount)}</td></tr>
                ))}</tbody></table>}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MonthlyView });
