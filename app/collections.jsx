/* =========================================================
   추심대상 목록 + 연락결과 기록
   ========================================================= */
function CollectionModal({ col, onClose }) {
  const { addCollectionLog, completeCollection, payCollection } = useStore();
  const toast = useToast();
  const [date, setDate] = useState(CALC.fmtDate(CALC.TODAY));
  const [text, setText] = useState("");
  const [status, setStatus] = useState(col.status);
  const [copied, setCopied] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [payAmt, setPayAmt] = useState(col.due);
  const [payDate, setPayDate] = useState(CALC.fmtDate(CALC.TODAY));
  const [payMemo, setPayMemo] = useState("");

  const smsText = `${col.name} 님, 강원도 개인소형화물협회입니다. 미납 ${col.account || "협회비"} ${CALC.wonNum(col.due)}원(${col.months || 0}개월)이 있습니다. 납부 부탁드립니다. 문의 033-254-3221`;
  const copySms = () => {
    const done = () => { setCopied(true); toast("문자 내용 복사됨", "check"); setTimeout(() => setCopied(false), 2200); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(smsText).then(done, done);
    } else {
      const ta = document.createElement("textarea"); ta.value = smsText; document.body.appendChild(ta);
      ta.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(ta); done();
    }
  };

  const save = () => {
    if (!text.trim()) return;
    addCollectionLog(col.id, { date, text: text.trim(), status, muted: false });
    toast("연락 결과 기록 완료");
    setText("");
  };
  const complete = () => { completeCollection(col.id); toast(`${col.name}님 완납 처리`); onClose(); };
  const doPay = () => {
    const a = Math.max(0, +payAmt || 0);
    if (a <= 0) return;
    payCollection(col.id, a, payDate, payMemo.trim());
    toast(`${col.name}님 납부 ${CALC.won(a)} 처리` + (a >= col.due ? " — 완납" : ""));
    setPayOpen(false);
  };

  return (
    <Modal title={col.name} sub={`${col.region} · ${col.carNo} · ${col.phone}`} onClose={onClose} wide
      footer={<>
        <button className="btn btn--pri" onClick={() => { setPayAmt(col.due); setPayOpen(true); }} disabled={col.due <= 0}>
          <Icon name="wallet" size={15} />납부 처리</button>
        <button className="btn btn--soft" onClick={complete} disabled={col.due <= 0}><Icon name="checkcircle" size={15} />완납 처리</button>
        <div className="sp"></div>
        <button className="btn btn--ghost" onClick={onClose}>닫기</button>
      </>}>
      {payOpen && (
        <div className="payinline">
          <div className="payinline__head"><Icon name="wallet" size={15} style={{ color: "var(--accent)" }} />
            <b>납부 처리</b><span className="muted" style={{ fontSize: 12 }}>잔액 {CALC.won(col.due)}</span></div>
          <div className="grid3">
            <div className="field" style={{ margin: 0 }}><label>납부 금액</label>
              <input className="in tnum" type="number" value={payAmt} onChange={(e) => setPayAmt(e.target.value)} autoFocus /></div>
            <div className="field" style={{ margin: 0 }}><label>납부일자</label>
              <input className="in" type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} /></div>
            <div className="field" style={{ margin: 0 }}><label>납부 후 잔액</label>
              <input className="in tnum" readOnly value={CALC.won(Math.max(0, col.due - (+payAmt || 0)))}
                style={{ fontWeight: 700, color: (col.due - (+payAmt || 0)) <= 0 ? "var(--green-ink)" : "var(--red-ink)" }} /></div>
          </div>
          <div className="field" style={{ marginTop: 10, marginBottom: 10 }}><label>메모</label>
            <input className="in" value={payMemo} onChange={(e) => setPayMemo(e.target.value)} placeholder="예: 1차 분납 입금" /></div>
          <div className="flex" style={{ gap: 8 }}>
            <button className="btn btn--pri btn--sm" onClick={doPay}><Icon name="check" size={13} />납부 확정</button>
            <button className="btn btn--ghost btn--sm" onClick={() => setPayOpen(false)}>취소</button>
          </div>
        </div>
      )}
      <div className="flex" style={{ gap: 8, marginBottom: 14 }}>
        <span className="badge badge--red">{col.reason}</span>
        <span className="badge badge--gray">{col.account || "협회비"}</span>
        <span className="muted">종료일 {col.endDate}</span>
        <div style={{ flex: 1 }}></div>
        <span className="muted">미수금 잔액</span>
        <span className="cell-amt due tnum" style={{ fontSize: 17 }}>{CALC.won(col.due)}</span>
      </div>

      {/* 문자 자동생성 */}
      <div className="smsbox">
        <div className="smsbox__head">
          <span className="flex" style={{ gap: 6, fontWeight: 700, fontSize: 12.5 }}><Icon name="receipt" size={14} style={{ color: "var(--accent)" }} />독촉 문자 자동생성</span>
          <button className={"btn btn--sm " + (copied ? "btn--soft" : "btn--pri")} onClick={copySms}>
            <Icon name={copied ? "check" : "file"} size={13} />{copied ? "복사됨" : "문자 복사"}</button>
        </div>
        <div className="smsbox__body">{smsText}</div>
      </div>

      <div className="sect-h"><h2>연락 결과 기록</h2><div className="ln"></div></div>
      <div className="tl" style={{ marginBottom: 18 }}>
        {col.logs.map((l, i) => (
          <div key={i} className={"tl__item" + (l.muted ? " muted" : "")}>
            <div className="tl__date">{l.date}</div>
            <div className="tl__body">{l.text}</div>
          </div>
        ))}
        {col.logs.length === 0 && <div className="muted" style={{ fontSize: 13 }}>기록 없음</div>}
      </div>

      <div className="card" style={{ background: "var(--surface-2)", padding: 14 }}>
        <div className="grid2">
          <div className="field" style={{ margin: 0 }}><label>전화 일자</label>
            <input className="in" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div className="field" style={{ margin: 0 }}><label>처리 상태</label>
            <select className="in" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option>연락중</option><option>분납중</option><option>완납</option><option>연락불가</option>
            </select></div>
        </div>
        <div className="field" style={{ marginTop: 12, marginBottom: 10 }}><label>내용</label>
          <textarea className="in" value={text} onChange={(e) => setText(e.target.value)}
            placeholder="예: 통화 완료 — 이번 달 분납 약속"></textarea></div>
        <button className="btn btn--pri btn--sm" onClick={save}><Icon name="phone" size={14} />기록 추가</button>
      </div>
    </Modal>
  );
}

function CollectionsView() {
  const { collections } = useStore();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(null);
  const rows = collections.filter((c) => !q || c.name.includes(q) || c.carNo.includes(q));
  const total = collections.reduce((s, c) => s + c.due, 0);
  const statusBadge = (s) => {
    const map = { "연락불가": "gray", "연락중": "yellow", "분납중": "blue", "완납": "green" };
    return <span className={"badge badge--" + (map[s] || "gray")}>{s}</span>;
  };
  return (
    <div className="content--narrow">
      <div className="kpis">
        <div className="kpi"><div className="kpi__ico" style={{ background: "var(--red-soft)", color: "var(--red-ink)" }}><Icon name="collect" size={20} /></div>
          <div className="kpi__label">총 추심금액</div><div className="kpi__val tnum">{CALC.wonNum(total)}<small>원</small></div></div>
        <div className="kpi"><div className="kpi__ico" style={{ background: "var(--violet-soft)", color: "var(--violet-ink)" }}><Icon name="user" size={20} /></div>
          <div className="kpi__label">추심 대상</div><div className="kpi__val tnum">{collections.filter((c) => c.status !== "완납").length}<small>명</small></div></div>
        <div className="kpi"><div className="kpi__ico" style={{ background: "var(--blue-soft)", color: "var(--blue-ink)" }}><Icon name="phone" size={20} /></div>
          <div className="kpi__label">분납 진행중</div><div className="kpi__val tnum">{collections.filter((c) => c.status === "분납중").length}<small>명</small></div></div>
        <div className="kpi"><div className="kpi__ico" style={{ background: "var(--green-soft)", color: "var(--green-ink)" }}><Icon name="checkcircle" size={20} /></div>
          <div className="kpi__label">완납</div><div className="kpi__val tnum">{collections.filter((c) => c.status === "완납").length}<small>명</small></div></div>
      </div>

      <div className="toolbar">
        <div className="search"><Icon name="search" size={16} />
          <input placeholder="성명 · 차량번호 검색" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="toolbar__sp"></div>
        <button className="btn btn--ghost btn--sm"><Icon name="download" size={15} />엑셀</button>
      </div>

      <div className="tablewrap">
        <div className="tscroll">
          <table className="dt">
            <thead><tr>
              <th>지역</th><th>차량번호</th><th>성명</th><th>핸드폰</th>
              <th className="num">미수금액</th><th>종료사유</th><th>종료일자</th><th>상태</th><th className="ctr">연락기록</th>
            </tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="clickable" onClick={() => setSel(c)} style={c.status === "완납" ? { opacity: .55 } : null}>
                  <td className="muted">{c.region}</td>
                  <td className="tnum nowrap">{c.carNo}</td>
                  <td className="cell-name">{c.name}</td>
                  <td className="muted tnum">{c.phone}</td>
                  <td className="num"><span className={"cell-amt tnum " + (c.due > 0 ? "due" : "zero")}>{CALC.wonNum(c.due)}</span></td>
                  <td><span className="badge badge--gray">{c.reason}</span></td>
                  <td className="muted nowrap">{c.endDate}</td>
                  <td>{statusBadge(c.status)}</td>
                  <td className="ctr"><button className="btn btn--ghost btn--sm" onClick={(e) => { e.stopPropagation(); setSel(c); }}>
                    <Icon name="phone" size={13} />연락·납부</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <Empty icon="collect" title="추심대상이 없습니다" desc="폐업·탈퇴·양도 시 잔액이 있으면 자동으로 이동됩니다." />}
        </div>
      </div>
      {sel && <CollectionModal col={collections.find((c) => c.id === sel.id) || sel} onClose={() => setSel(null)} />}
    </div>
  );
}

Object.assign(window, { CollectionsView });
