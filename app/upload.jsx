/* =========================================================
   통장 업로드 → 자동매칭 → 승인 / 수동지정
   ========================================================= */
function matchRow(row, liveMembers, certList) {
  const cands = liveMembers.filter((m) => m.name === row.depositor && CALC.dueAmount(m) >= 0 && m.chargeType);
  const due = liveMembers.filter((m) => m.name === row.depositor);
  if (due.length === 1) return { type: "auto", candidates: due };
  if (due.length > 1) return { type: "review", candidates: due };
  if (certList.includes(row.depositor)) return { type: "manual", subtype: "cert", candidates: [] };
  return { type: "manual", subtype: "etc", candidates: [] };
}

/* ---- 자동매칭 확인·승인 팝업 ---- */
function ApprovalModal({ row, candidates, onClose, onDone }) {
  const { addPayment } = useStore();
  const toast = useToast();
  const [pick, setPick] = useState(candidates[0]?.id || "");
  const member = candidates.find((m) => m.id === pick) || candidates[0];
  const monthly = CALC.monthlyAmount(member);
  const defMonths = Math.max(1, Math.round(row.amount / monthly));
  const [months, setMonths] = useState(defMonths);
  const [payDate, setPayDate] = useState(row.date);
  const [method, setMethod] = useState(member.autopay ? "자동이체" : "계좌이체");
  const [note, setNote] = useState("");

  useEffect(() => { setMonths(Math.max(1, Math.round(row.amount / CALC.monthlyAmount(member)))); }, [pick]);

  const curUnpaid = CALC.unpaidMonths(member);
  const afterUnpaid = Math.max(0, curUnpaid - months);
  const payAmount = months * monthly;

  const confirm = () => {
    addPayment(member.id, { date: payDate, months, amount: payAmount, method });
    toast(`${member.name}님 납부 처리 완료 · ${months}개월 (${CALC.won(payAmount)})`);
    onDone(row.id);
    onClose();
  };
  return (
    <Modal title="자동매칭 확인 · 승인" sub="통장 입금 내역을 회원 미수금과 대조합니다" onClose={onClose} wide
      footer={<>
        <span className="mstat mstat--auto"><span className="dot"></span>자동매칭됨</span>
        <div className="sp"></div>
        <button className="btn btn--ghost" onClick={onClose}>취소</button>
        <button className="btn btn--pri" onClick={confirm}><Icon name="check" size={15} />납부 승인</button>
      </>}>
      <div className="muted" style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: ".04em", marginBottom: 7 }}>통장 원본 정보</div>
      <ReadGrid items={[
        { k: "거래일자", v: row.date },
        { k: "입금자명", v: row.depositor },
        { k: "입금액", v: CALC.won(row.amount), tone: "accent" },
        { k: "농협 거래내역", v: "정상 입금" },
      ]} />

      {candidates.length > 1 && (
        <div className="field" style={{ marginTop: 16 }}>
          <label>동명이인 — 회원 선택</label>
          <div className="chips">
            {candidates.map((m) => (
              <button key={m.id} className={"chip" + (pick === m.id ? " on" : "")} onClick={() => setPick(m.id)}>
                {m.region} · {m.carNo}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="sect-h"><h2>매칭된 회원</h2><div className="ln"></div></div>
      <div className="flex" style={{ gap: 8, marginBottom: 14 }}>
        <span className="cell-name" style={{ fontSize: 15 }}>{member.name}</span>
        <span className="muted">{member.region} · {member.carNo}</span>
        <ChargeBadge type={member.chargeType} />
        {member.autopay && <span className="tag-auto"><Icon name="refresh" size={11} />자동이체</span>}
      </div>

      <div className="sect-h"><h2>납부 처리 정보</h2><div className="ln"></div></div>
      <div className="grid3">
        <div className="field"><label>납부 개월수</label>
          <input className="in tnum" type="number" min="1" value={months} onChange={(e) => setMonths(Math.max(1, +e.target.value || 1))} /></div>
        <div className="field"><label>납부 금액 (자동)</label>
          <input className="in tnum" value={CALC.won(payAmount)} readOnly style={{ fontWeight: 700 }} /></div>
        <div className="field"><label>납부 후 미납개월수</label>
          <input className="in tnum" value={afterUnpaid + "개월"} readOnly
            style={{ fontWeight: 700, color: afterUnpaid > 0 ? "var(--yellow-ink)" : "var(--green-ink)" }} /></div>
      </div>
      <div className="grid2">
        <div className="field"><label>납부일자</label>
          <input className="in" type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} /></div>
        <div className="field"><label>납부방법</label>
          <select className="in" value={method} onChange={(e) => setMethod(e.target.value)}>
            <option>계좌이체</option><option>자동이체</option><option>현금</option>
          </select></div>
      </div>
      <div className="field"><label>메모 (선택 · 특이사항)</label>
        <input className="in" value={note} onChange={(e) => setNote(e.target.value)} placeholder="특이사항 기록" /></div>
      {payAmount !== row.amount && (
        <div className="badge badge--yellow" style={{ height: "auto", padding: "7px 10px", lineHeight: 1.4 }}>
          <Icon name="alert" size={13} />입금액({CALC.won(row.amount)})과 납부금액({CALC.won(payAmount)})이 다릅니다. 개월수를 확인하세요.
        </div>
      )}
    </Modal>
  );
}

/* ---- 수동지정 팝업 (잡수입 / 가수금) ---- */
function ManualModal({ row, subtype, onClose, onDone }) {
  const { addMisc, addSuspense, addPayment, liveMembers } = useStore();
  const toast = useToast();
  const [cat, setCat] = useState("잡수입");
  const [miscType, setMiscType] = useState(subtype === "cert" ? "자격증명 수수료" : "기타");
  const [carType, setCarType] = useState("택배");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  // 미수금 직접매칭
  const [mq, setMq] = useState("");
  const [pickId, setPickId] = useState(null);
  const matchedMember = liveMembers.find((m) => m.id === pickId);
  const searchRes = mq ? liveMembers.filter((m) => m.name.includes(mq) || m.carNo.includes(mq)).slice(0, 6) : [];

  const isCert = cat === "잡수입" && miscType === "자격증명 수수료";
  // 금액 항목별 분리 입력 (자격증명 수수료 시 수수료 + 관리비 선납)
  const [feeAmt, setFeeAmt] = useState(carType === "택배" ? 30000 : 50000);
  const [preAmt, setPreAmt] = useState(Math.max(0, row.amount - (carType === "택배" ? 30000 : 50000)));
  useEffect(() => {
    const f = carType === "택배" ? 30000 : 50000;
    setFeeAmt(f); setPreAmt(Math.max(0, row.amount - f));
  }, [carType]);
  const splitSum = (+feeAmt || 0) + (+preAmt || 0);
  const splitOk = splitSum === row.amount;

  const canSubmit = cat === "미수금" ? !!matchedMember
    : cat === "확인필요" ? true
    : isCert ? splitOk : true;

  const confirm = () => {
    if (!canSubmit) return;
    if (cat === "미수금" && matchedMember) {
      const mAmt = CALC.monthlyAmount(matchedMember);
      const months = Math.max(1, Math.round(row.amount / mAmt));
      addPayment(matchedMember.id, { date: row.date, months, amount: row.amount, method: "계좌이체" });
      toast(`${matchedMember.name}님 직접매칭 납부 처리 — ${months}개월 (${CALC.won(row.amount)})`);
    } else if (cat === "가수금") {
      addSuspense({ date: row.date, name: row.depositor, amount: row.amount, reason, id: "S" + Date.now() });
      toast(`가수금 보류 등록 — ${row.depositor} ${CALC.won(row.amount)}`);
    } else if (cat === "확인필요") {
      addSuspense({ date: row.date, name: row.depositor, amount: row.amount, reason: "분류 보류 — " + (note || "확인 필요"), id: "S" + Date.now(), pending: true });
      toast(`확인필요 보류 — ${row.depositor} ${CALC.won(row.amount)}`);
    } else if (isCert) {
      addMisc({ date: row.date, name: row.depositor, amount: +feeAmt, type: "자격증명 수수료", detail: carType, id: "I" + Date.now() });
      toast(`자격증명 수수료 ${CALC.won(+feeAmt)}${(+preAmt > 0) ? ` + 관리비 선납 ${CALC.won(+preAmt)}` : ""} 등록`);
    } else {
      addMisc({ date: row.date, name: row.depositor, amount: row.amount, type: miscType, detail: note, id: "I" + Date.now() });
      toast(`잡수입 등록 — ${miscType} ${CALC.won(row.amount)}`);
    }
    onDone(row.id);
    onClose();
  };
  return (
    <Modal title="수동 지정" sub="명단에 없는 입금을 항목별로 분류합니다 — 사람이 확인 후 지정" onClose={onClose}
      footer={<>
        <span className="mstat mstat--manual"><span className="dot"></span>수동지정 필요</span>
        <div className="sp"></div>
        <button className="btn btn--ghost" onClick={onClose}>취소</button>
        <button className="btn btn--pri" onClick={confirm} disabled={!canSubmit}>
          {cat === "미수금" ? "납부 처리" : "등록"}</button>
      </>}>
      <ReadGrid items={[
        { k: "거래일자", v: row.date },
        { k: "입금자명", v: row.depositor },
        { k: "입금액", v: CALC.won(row.amount), tone: "accent" },
        { k: "미수금 명단", v: "미존재", tone: "red" },
      ]} />
      <div className="field" style={{ marginTop: 16 }}>
        <label>항목 분류</label>
        <div className="chips">
          {["미수금", "잡수입", "가수금", "확인필요"].map((c) => (
            <button key={c} className={"chip" + (cat === c ? " on" : "")} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
      </div>
      {cat === "미수금" && (
        <div className="field">
          <label>회원 검색 — 직접 매칭</label>
          {matchedMember ? (
            <div className="matchedrow">
              <div>
                <div className="cell-name">{matchedMember.name} <span className="muted" style={{ fontWeight: 400 }}>· {matchedMember.region} · {matchedMember.carNo}</span></div>
                <div className="flex" style={{ gap: 6, marginTop: 4 }}><ChargeBadge type={matchedMember.chargeType} />
                  <span className="muted" style={{ fontSize: 12 }}>현재 미납 {CALC.unpaidMonths(matchedMember)}개월 · {CALC.won(CALC.dueAmount(matchedMember))}</span></div>
              </div>
              <button className="btn btn--ghost btn--sm" onClick={() => { setPickId(null); setMq(""); }}>변경</button>
            </div>
          ) : (
            <>
              <div className="search" style={{ minWidth: 0 }}>
                <Icon name="search" size={15} />
                <input placeholder="성명 · 차량번호로 회원 검색" value={mq} onChange={(e) => setMq(e.target.value)} autoFocus />
              </div>
              {mq && (
                <div className="searchlist">
                  {searchRes.map((m) => (
                    <button key={m.id} className="searchlist__item" onClick={() => setPickId(m.id)}>
                      <span className="cell-name">{m.name}</span>
                      <span className="muted" style={{ fontSize: 12 }}>{m.region} · {m.carNo} · {m.chargeType}</span>
                    </button>
                  ))}
                  {searchRes.length === 0 && <div className="muted" style={{ fontSize: 12.5, padding: "8px 11px" }}>일치하는 회원이 없습니다</div>}
                </div>
              )}
            </>
          )}
        </div>
      )}
      {cat === "잡수입" && (
        <div className="field">
          <label>잡수입 세부항목</label>
          <select className="in" value={miscType} onChange={(e) => setMiscType(e.target.value)}>
            <option>자격증명 수수료</option><option>월세</option><option>보험 수수료</option><option>기타</option>
          </select>
        </div>
      )}
      {isCert && (
        <>
          <div className="field">
            <label>차량번호 유형</label>
            <div className="chips">
              <button className={"chip" + (carType === "택배" ? " on" : "")} onClick={() => setCarType("택배")}>택배</button>
              <button className={"chip" + (carType === "개인" ? " on" : "")} onClick={() => setCarType("개인")}>개인</button>
            </div>
          </div>
          <div className="field">
            <label>금액 분리 입력</label>
            <div className="split">
              <div className="split__row">
                <span className="split__lab"><span className="badge badge--yellow">잡수입</span>자격증명 수수료</span>
                <input className="in tnum split__in" type="number" value={feeAmt} onChange={(e) => setFeeAmt(e.target.value)} />
                <span className="split__won">원</span>
              </div>
              <div className="split__row">
                <span className="split__lab"><span className="badge badge--blue">미수금</span>관리비 선납</span>
                <input className="in tnum split__in" type="number" value={preAmt} onChange={(e) => setPreAmt(e.target.value)} />
                <span className="split__won">원</span>
              </div>
              <div className={"split__sum" + (splitOk ? " ok" : " bad")}>
                <span>합계</span>
                <span className="tnum">{CALC.wonNum(splitSum)} / {CALC.wonNum(row.amount)}</span>
                {splitOk
                  ? <span className="flex" style={{ gap: 4, color: "var(--green-ink)" }}><Icon name="check" size={14} />일치</span>
                  : <span className="flex" style={{ gap: 4, color: "var(--red-ink)" }}><Icon name="alert" size={14} />불일치</span>}
              </div>
            </div>
          </div>
        </>
      )}
      {cat === "가수금" && (
        <div className="field"><label>가수금 사유</label>
          <textarea className="in" value={reason} onChange={(e) => setReason(e.target.value)}
            placeholder="협회가입 연락 없음 / 출처 불명 등 — 추후 확인 후 이동"></textarea></div>
      )}
      {cat === "확인필요" && (
        <div className="badge badge--violet" style={{ height: "auto", padding: "10px 13px", lineHeight: 1.5 }}>
          <Icon name="alert" size={14} />분류 불가 건으로 보류 처리됩니다. 추후 담당자 확인 후 재분류하세요.
        </div>
      )}
      <div className="field" style={{ marginTop: 12 }}><label>비고</label>
        <input className="in" value={note} onChange={(e) => setNote(e.target.value)} placeholder="메모 (선택)" /></div>
    </Modal>
  );
}

function UploadView() {
  const { liveMembers, certList } = useStore();
  const [uploaded, setUploaded] = useState(false);
  const [drag, setDrag] = useState(false);
  const [doneIds, setDoneIds] = useState([]);
  const [active, setActive] = useState(null); // {row, match}

  const rows = useMemo(() => DB.bankRows.map((r) => ({ row: r, match: matchRow(r, liveMembers, certList) })), [liveMembers]);
  const pendingCount = rows.filter((r) => !doneIds.includes(r.row.id)).length;
  const autoCount = rows.filter((r) => r.match.type === "auto").length;
  const reviewCount = rows.filter((r) => r.match.type === "review").length;
  const manualCount = rows.filter((r) => r.match.type === "manual").length;

  const open = (entry) => {
    if (entry.match.type === "manual") setActive({ kind: "manual", ...entry });
    else setActive({ kind: "approve", ...entry });
  };

  if (!uploaded) {
    return (
      <div className="content--narrow">
        <div className="card" style={{ padding: 24, marginBottom: 18 }}>
          <div className={drag ? "dropzone drag" : "dropzone"}
            onClick={() => setUploaded(true)}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); setUploaded(true); }}>
            <div className="dropzone__ico"><Icon name="upload" size={26} /></div>
            <h3>농협 거래내역 엑셀 업로드</h3>
            <p>.xlsx 파일을 끌어다 놓거나 클릭하여 선택하세요</p>
            <button className="btn btn--pri" style={{ marginTop: 16 }}><Icon name="file" size={15} />파일 선택</button>
          </div>
        </div>
        <div className="muted" style={{ fontSize: 12.5, lineHeight: 1.7 }}>
          업로드 시 입금자명을 기준으로 미수금 명단과 자동 대조합니다. 1명만 일치하면 <b>자동매칭</b>,
          명단에 없으면 <b>수동지정</b>, 동명이인이면 <b>확인필요</b>로 분류되며 담당자 확인 후 승인됩니다.
        </div>
      </div>
    );
  }

  return (
    <div className="content--narrow">
      <div className="kpis" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <div className="kpi"><div className="kpi__label">총 거래건수</div><div className="kpi__val tnum">{rows.length}<small>건</small></div></div>
        <div className="kpi"><div className="kpi__label">자동매칭</div><div className="kpi__val tnum" style={{ color: "var(--green-ink)" }}>{autoCount}<small>건</small></div></div>
        <div className="kpi"><div className="kpi__label">확인필요(동명이인)</div><div className="kpi__val tnum" style={{ color: "var(--violet-ink)" }}>{reviewCount}<small>건</small></div></div>
        <div className="kpi"><div className="kpi__label">수동지정</div><div className="kpi__val tnum" style={{ color: "var(--yellow-ink)" }}>{manualCount}<small>건</small></div></div>
      </div>

      <div className="card">
        <div className="card__head">
          <Icon name="file" size={17} style={{ color: "var(--accent)" }} />
          <div><h3>농협_거래내역_2026-06.xlsx</h3><div className="sub">매칭 미리보기 · 담당자 확인 후 승인</div></div>
          <div style={{ flex: 1 }}></div>
          <span className="muted" style={{ fontSize: 12.5 }}>처리 대기 {pendingCount}건</span>
          <button className="btn btn--ghost btn--sm" onClick={() => { setUploaded(false); setDoneIds([]); }}>
            <Icon name="refresh" size={14} />다시 업로드</button>
        </div>
        <div className="tscroll">
          <table className="dt">
            <thead><tr>
              <th>거래일자</th><th>입금자명</th><th className="num">입금액</th>
              <th>매칭 상태</th><th>매칭 회원 / 분류</th><th className="ctr">처리</th>
            </tr></thead>
            <tbody>
              {rows.map(({ row, match }) => {
                const done = doneIds.includes(row.id);
                const m = match.candidates[0];
                return (
                  <tr key={row.id} style={done ? { opacity: .5 } : null}>
                    <td className="muted nowrap">{row.date}</td>
                    <td className="cell-name">{row.depositor}</td>
                    <td className="num tnum cell-amt">{CALC.wonNum(row.amount)}</td>
                    <td>
                      {done ? <span className="mstat mstat--done"><span className="dot"></span>처리완료</span>
                        : match.type === "auto" ? <span className="mstat mstat--auto"><span className="dot"></span>자동매칭</span>
                        : match.type === "review" ? <span className="mstat mstat--review"><span className="dot"></span>확인필요</span>
                        : <span className="mstat mstat--manual"><span className="dot"></span>수동지정</span>}
                    </td>
                    <td className="muted">
                      {match.type === "auto" && <span>{m.region} · {m.carNo} · <b style={{ color: "var(--ink-1)" }}>{m.chargeType}</b></span>}
                      {match.type === "review" && <span>동명이인 {match.candidates.length}명 — 선택 필요</span>}
                      {match.type === "manual" && <span>{match.subtype === "cert" ? "자격증명 발급명단 일치" : "명단 미존재 → 항목 지정"}</span>}
                    </td>
                    <td className="ctr">
                      {done ? <Icon name="checkcircle" size={18} style={{ color: "var(--green)" }} />
                        : <button className="btn btn--soft btn--sm" onClick={() => open({ row, match })}>
                            {match.type === "auto" ? "확인·승인" : match.type === "review" ? "회원 선택" : "항목 지정"}
                          </button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {active && active.kind === "approve" &&
        <ApprovalModal row={active.row} candidates={active.match.candidates}
          onClose={() => setActive(null)} onDone={(id) => setDoneIds((a) => [...a, id])} />}
      {active && active.kind === "manual" &&
        <ManualModal row={active.row} subtype={active.match.subtype}
          onClose={() => setActive(null)} onDone={(id) => setDoneIds((a) => [...a, id])} />}
    </div>
  );
}

Object.assign(window, { UploadView });
