/* =========================================================
   미수금 명단 — KPI / 필터·정렬·검색 / 회원 상세
   ========================================================= */
function StatusModal({ member, onClose }) {
  const { moveToCollection } = useStore();
  const toast = useToast();
  const [reason, setReason] = useState(member.chargeType === "관리비" ? "관리비폐지" : "탈퇴");
  const [endDate, setEndDate] = useState(CALC.fmtDate(CALC.TODAY));
  const [note, setNote] = useState("");
  const due = CALC.dueAmount(member);
  const reasons = [
    { v: "관리비폐지", d: "관리비 부과 중단" },
    { v: "폐지(전체)", d: "관리비+협회비 전체 중단" },
    { v: "탈퇴", d: "협회비만 중단" },
    { v: "양도", d: "양도인 종료 · 양수인 신규등록" },
  ];
  const apply = () => {
    moveToCollection(member.id, reason, endDate);
    toast(due > 0 ? `${member.name}님 → 추심대상 이동 (${CALC.won(due)})` : `${member.name}님 ${reason} 처리 완료`);
    onClose();
  };
  return (
    <Modal title="상태 변경 — 폐업 · 탈퇴 · 양도" sub={`${member.name} · ${member.carNo}`} onClose={onClose}
      footer={<>
        <div className="sp"></div>
        <button className="btn btn--ghost" onClick={onClose}>취소</button>
        <button className="btn btn--danger" onClick={apply}>처리 적용</button>
      </>}>
      <div className="field">
        <label>종료 유형</label>
        <div className="chips">
          {reasons.map((r) => (
            <button key={r.v} className={"chip" + (reason === r.v ? " on" : "")} onClick={() => setReason(r.v)}>{r.v}</button>
          ))}
        </div>
        <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>{reasons.find((r) => r.v === reason).d}</div>
      </div>
      <div className="grid2">
        <div className="field"><label>종료 일자</label>
          <input className="in" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>
        <div className="field"><label>현재 미수금 잔액</label>
          <input className="in" value={CALC.won(due)} readOnly style={{ fontWeight: 700, color: due > 0 ? "var(--red-ink)" : "var(--ink-3)" }} /></div>
      </div>
      <div className="field"><label>비고 {reason === "양도" && "(양도일자 · 양수인 등)"}</label>
        <textarea className="in" value={note} onChange={(e) => setNote(e.target.value)}
          placeholder={reason === "양도" ? "예: 2026-06-02 양도, 양수인 홍길동" : "메모"}></textarea></div>
    </Modal>
  );
}

function MemberDetailModal({ member, onClose }) {
  const { adjustDue } = useStore();
  const toast = useToast();
  const [showStatus, setShowStatus] = useState(false);
  const [editing, setEditing] = useState(false);
  const start = CALC.chargeStart(member);
  const unpaid = CALC.unpaidMonths(member);
  const monthly = CALC.monthlyAmount(member);
  const due = CALC.dueAmount(member);
  const senior = CALC.is70(member);
  // 인가일자 = 부과 기준일(자격증명발급일/가입일)의 1개월 전 (인가 후 발급·가입 순서)
  const basis = member.chargeType === "관리비" ? member.certDate : member.joinDate;
  const authDate = member.authDate || (basis ? CALC.addMonthSameDay(basis, -1) : member.joinDate || member.certDate);

  const [amt, setAmt] = useState(due);
  const [memo, setMemo] = useState(member.dueMemo || "");
  useEffect(() => { setAmt(due); }, [member.id]);

  const saveAmt = () => {
    adjustDue(member.id, Math.max(0, +amt || 0), memo.trim());
    toast(`${member.name}님 미수금액 수정 — ${CALC.won(Math.max(0, +amt || 0))}`);
    setEditing(false);
  };

  if (showStatus) return <StatusModal member={member} onClose={onClose} />;
  return (
    <Modal title={member.name} sub={`${member.region} · ${member.carNo}`} onClose={onClose} wide
      footer={<>
        <button className="btn btn--ghost" onClick={() => setShowStatus(true)}>
          <Icon name="move" size={15} />상태 변경 (폐업·탈퇴·양도)</button>
        <div className="sp"></div>
        <button className="btn btn--ghost" onClick={onClose}>닫기</button>
      </>}>
      <div className="flex" style={{ gap: 8, marginBottom: 16 }}>
        <MemberKindBadge kind={member.kind} />
        <ChargeBadge type={member.chargeType} />
        {member.assoc && <span className="badge badge--gray">협회가입</span>}
        {member.autopay && <span className="tag-auto"><Icon name="refresh" size={12} />자동이체</span>}
        {senior && <span className="badge badge--green">70세</span>}
      </div>

      {/* 미납 / 미수금 큰 표시 */}
      <div className="bigstat">
        <div className="bigstat__seg">
          <div className="bigstat__k">미납개월수</div>
          <div className="bigstat__v tnum" style={{ color: unpaid > 0 ? "var(--red-ink)" : "var(--green-ink)" }}>
            {member.dueOverride != null ? "—" : unpaid + "개월"}</div>
        </div>
        <div className="bigstat__div"></div>
        <div className="bigstat__seg">
          <div className="flex" style={{ justifyContent: "space-between" }}>
            <div className="bigstat__k">미수금액 {member.dueOverride != null && <span className="badge badge--yellow" style={{ height: 17, fontSize: 10, marginLeft: 4 }}>수정됨</span>}</div>
            {!editing && <button className="btn btn--ghost btn--sm" style={{ height: 26 }} onClick={() => setEditing(true)}>
              <Icon name="edit" size={13} />금액 수정</button>}
          </div>
          {!editing ? (
            <div className="bigstat__v tnum" style={{ color: due > 0 ? "var(--red-ink)" : "var(--green-ink)" }}>{CALC.won(due)}</div>
          ) : (
            <div style={{ marginTop: 8 }}>
              <div className="flex" style={{ gap: 8 }}>
                <input className="in tnum" type="number" value={amt} onChange={(e) => setAmt(e.target.value)}
                  style={{ height: 38, fontWeight: 700, fontSize: 16 }} autoFocus />
                <span className="muted nowrap" style={{ fontSize: 13 }}>원</span>
              </div>
              <input className="in" value={memo} onChange={(e) => setMemo(e.target.value)}
                placeholder="수정 사유 메모 (예: 일부 면제, 직접 조정)" style={{ marginTop: 8, height: 38, fontSize: 13 }} />
              <div className="flex" style={{ gap: 8, marginTop: 8 }}>
                <button className="btn btn--pri btn--sm" onClick={saveAmt}><Icon name="check" size={13} />저장</button>
                <button className="btn btn--ghost btn--sm" onClick={() => { setEditing(false); setAmt(due); }}>취소</button>
              </div>
            </div>
          )}
        </div>
      </div>
      {member.dueOverride != null && member.dueMemo && !editing && (
        <div className="muted" style={{ fontSize: 12, marginTop: -4, marginBottom: 14 }}>
          <Icon name="edit" size={11} style={{ verticalAlign: -1, marginRight: 3 }} />수정 사유: {member.dueMemo}</div>
      )}

      {/* 기본 정보 */}
      <ReadGrid items={[
        { k: "주민등록번호", v: member.rrn },
        { k: "연령 (2026 기준)", v: `만 ${CALC.ageOf(member)}세` },
        { k: "핸드폰", v: member.phone },
        { k: "주소", v: member.addr, span: true },
      ]} />

      {/* 인허가 정보 */}
      <div className="sect-h"><h2>인허가 정보</h2><div className="ln"></div></div>
      <ReadGrid items={[
        { k: "차량유형", v: member.kind === "택배" ? "택배" : "개인" },
        { k: "협회 가입여부", v: member.assoc ? "가입" : "미가입", tone: member.assoc ? "green" : "" },
        { k: "인가일자", v: CALC.fmtDate(authDate) },
        { k: "가입일자", v: member.joinDate ? CALC.fmtDate(member.joinDate) : "—" },
        { k: member.chargeType === "관리비" ? "자격증명 발급일" : "자격증명 발급일",
          v: member.certDate ? CALC.fmtDate(member.certDate) : "—" },
        { k: "부과 시작일", v: CALC.fmtDate(start), tone: "accent" },
        { k: "월 부과금액", v: CALC.won(monthly) + (senior ? " (70세)" : "") },
        { k: "최근 납부일", v: CALC.lastPayDate(member) || "—" },
      ]} />
    </Modal>
  );
}

const REGION_ORDER = ["춘천", "원주", "강릉", "동해", "속초", "삼척", "홍천", "평창", "정선", "철원", "양양"];

function ClosureHistory() {
  const { closureEvents } = useStore();
  const [f, setF] = useState("전체");
  const rows = closureEvents.filter((e) => f === "전체" || e.status === f);
  const evBadge = (t) => {
    const map = { "폐업": "red", "양도": "violet", "이관": "blue" };
    return <span className={"badge badge--" + (map[t] || "gray")}>{t}</span>;
  };
  return (
    <>
      <div className="toolbar">
        <div className="chips">
          {["전체", "추심대상", "완납종결"].map((s) => (
            <button key={s} className={"chip" + (f === s ? " on" : "")} onClick={() => setF(s)} style={{ height: 38 }}>{s}</button>
          ))}
        </div>
        <div className="toolbar__sp"></div>
        <span className="muted" style={{ fontSize: 12.5 }}>{rows.length}건</span>
        <button className="btn btn--ghost btn--sm"><Icon name="download" size={15} />엑셀</button>
      </div>
      <div className="tablewrap">
        <div className="tscroll">
          <table className="dt">
            <thead><tr>
              <th>처리일자</th><th>차량번호</th><th>성명</th><th>이벤트유형</th>
              <th>관리번호</th><th className="num">미수금 잔액</th><th>상태</th><th>메모</th>
            </tr></thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td className="muted nowrap tnum">{e.date}</td>
                  <td className="tnum nowrap">{e.carNo}</td>
                  <td className="cell-name">{e.name}</td>
                  <td>{evBadge(e.eventType)}</td>
                  <td className="muted tnum nowrap">{e.mgmtNo}</td>
                  <td className="num"><span className={"cell-amt tnum " + (e.remaining > 0 ? "due" : "zero")}>{CALC.wonNum(e.remaining)}</span></td>
                  <td>{e.status === "추심대상"
                    ? <span className="badge badge--yellow"><span className="dot"></span>추심대상</span>
                    : <span className="badge badge--green"><span className="dot"></span>완납종결</span>}</td>
                  <td className="muted">{e.memo}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <Empty icon="list" title="이력이 없습니다" desc="폐업·양도·이관 처리 시 자동 기록됩니다." />}
        </div>
      </div>
    </>
  );
}

function ManualAddModal({ onClose }) {
  const { registerMember } = useStore();
  const toast = useToast();
  const [region, setRegion] = useState("춘천");
  const [carNo, setCarNo] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addr, setAddr] = useState("");
  const [rrn, setRrn] = useState("");
  const [kind, setKind] = useState("택배");
  const [assoc, setAssoc] = useState(false);
  const [certDate, setCertDate] = useState(CALC.fmtDate(CALC.TODAY));
  const [joinDate, setJoinDate] = useState(CALC.fmtDate(CALC.TODAY));
  const [autopay, setAutopay] = useState(false);

  // 부과유형 자동 판별 (명세 3.1 / 7.1)
  let chargeType = null;
  if (kind === "택배") chargeType = assoc ? "협회비" : "관리비";
  else chargeType = assoc ? "협회비" : null;

  const birthDate = (() => {
    if (!/^\d{6}/.test(rrn)) return "1980-01-01";
    const yy = +rrn.slice(0, 2), mm = rrn.slice(2, 4), dd = rrn.slice(4, 6);
    const clean = rrn.replace("-", "");
    const g = clean[6];
    const century = (g === "1" || g === "2") ? 1900 : 2000;
    return `${century + yy}-${mm}-${dd}`;
  })();

  const preview = chargeType ? {
    kind, assoc, chargeType, autopay, birthDate,
    certDate: chargeType === "관리비" ? certDate : null,
    joinDate: chargeType === "협회비" ? joinDate : null,
  } : null;
  const monthly = preview ? CALC.monthlyAmount(preview) : 0;
  const start = preview ? CALC.chargeStart(preview) : null;
  const valid = name.trim() && carNo.trim();

  const submit = () => {
    if (!valid) return;
    if (!chargeType) {
      toast("개인회원·협회 미가입 — 부과 없음. 명단에 추가되지 않습니다.", "alert");
      onClose(); return;
    }
    registerMember({
      id: "M" + Date.now(), region, carNo: carNo.trim(), name: name.trim(), phone, addr, rrn,
      birthDate, kind, assoc, chargeType, autopay,
      certDate: chargeType === "관리비" ? certDate : null,
      joinDate: chargeType === "협회비" ? joinDate : null,
      manual: true,
    });
    toast(`${name.trim()}님 수동 추가 완료 — ${chargeType} ${CALC.won(monthly)}/월`);
    onClose();
  };

  return (
    <Modal title="미수금 명단 수동 추가" sub="연동 누락 회원을 직접 등록합니다" onClose={onClose} wide
      footer={<>
        <span className="muted" style={{ fontSize: 12 }}>* 회원정보 연동과 별개로 직접 입력</span>
        <div className="sp"></div>
        <button className="btn btn--ghost" onClick={onClose}>취소</button>
        <button className="btn btn--pri" onClick={submit} disabled={!valid}><Icon name="userplus" size={15} />명단 추가</button>
      </>}>
      <div className="grid2">
        <div className="field"><label>지역</label>
          <select className="in" value={region} onChange={(e) => setRegion(e.target.value)}>
            {REGION_ORDER.map((r) => <option key={r}>{r}</option>)}
          </select></div>
        <div className="field"><label>차량번호 *</label>
          <input className="in" value={carNo} onChange={(e) => setCarNo(e.target.value)} placeholder="예: 강원80배1234" /></div>
        <div className="field"><label>성명 *</label>
          <input className="in" value={name} onChange={(e) => setName(e.target.value)} placeholder="홍길동" /></div>
        <div className="field"><label>핸드폰</label>
          <input className="in" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="010-0000-0000" /></div>
      </div>
      <div className="field"><label>주소</label>
        <input className="in" value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="시/군 이하 주소" /></div>
      <div className="grid2">
        <div className="field"><label>주민등록번호 <span className="muted" style={{ fontWeight: 400 }}>(70세 판별)</span></label>
          <input className="in" value={rrn} onChange={(e) => setRrn(e.target.value)} placeholder="000000-0******" /></div>
        <div className="field"><label>자동이체</label>
          <div className="chips">
            <button className={"chip" + (autopay ? " on" : "")} onClick={() => setAutopay(true)}>등록</button>
            <button className={"chip" + (!autopay ? " on" : "")} onClick={() => setAutopay(false)}>미등록</button>
          </div></div>
      </div>

      <div className="grid2">
        <div className="field" style={{ margin: 0 }}><label>회원 유형</label>
          <div className="chips">
            <button className={"chip" + (kind === "택배" ? " on" : "")} onClick={() => setKind("택배")}>택배</button>
            <button className={"chip" + (kind === "개인" ? " on" : "")} onClick={() => setKind("개인")}>개인</button>
          </div></div>
        <div className="field" style={{ margin: 0 }}><label>협회 가입</label>
          <div className="chips">
            <button className={"chip" + (assoc ? " on" : "")} onClick={() => setAssoc(true)}>가입</button>
            <button className={"chip" + (!assoc ? " on" : "")} onClick={() => setAssoc(false)}>미가입</button>
          </div></div>
      </div>
      <div className="field" style={{ marginTop: 14 }}>
        {chargeType === "관리비"
          ? <><label>자격증명 발급일자</label><input className="in" type="date" value={certDate} onChange={(e) => setCertDate(e.target.value)} /></>
          : chargeType === "협회비"
          ? <><label>가입일자</label><input className="in" type="date" value={joinDate} onChange={(e) => setJoinDate(e.target.value)} /></>
          : <><label>부과 기준</label><input className="in" value="부과 없음" readOnly /></>}
      </div>

      <div className="sect-h"><h2>부과 자동 판별</h2><div className="ln"></div></div>
      {chargeType ? (
        <div className="calcband" style={{ marginTop: 0 }}>
          <div className="calcband__seg"><div className="k">부과 유형</div><div className="v" style={{ fontSize: 15 }}>{chargeType}</div></div>
          <div className="calcband__seg"><div className="k">월 부과금액</div><div className="v tnum" style={{ color: "var(--accent-ink)" }}>{CALC.wonNum(monthly)}{preview && CALC.is70(preview) ? " (감면)" : ""}</div></div>
          <div className="calcband__arrow"><Icon name="arrowR" size={15} /></div>
          <div className="calcband__seg"><div className="k">부과 시작일</div><div className="v tnum" style={{ fontSize: 15 }}>{CALC.fmtDate(start)}</div></div>
        </div>
      ) : (
        <div className="badge badge--gray" style={{ height: "auto", padding: "9px 12px", lineHeight: 1.5 }}>
          <Icon name="alert" size={14} />개인회원 · 협회 미가입 → 부과 없음. 명단에 추가되지 않습니다.
        </div>
      )}
    </Modal>
  );
}

function ReceivablesView() {
  const { liveMembers } = useStore();
  const [tab, setTab] = useState("전체");
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [sort, setSort] = useState("due");
  const [detail, setDetail] = useState(null);
  const [manualAdd, setManualAdd] = useState(false);

  const regions = useMemo(() => {
    const set = [...new Set(liveMembers.map((m) => m.region))];
    return set.sort((a, b) => REGION_ORDER.indexOf(a) - REGION_ORDER.indexOf(b));
  }, [liveMembers]);

  const rows = useMemo(() => {
    let r = liveMembers.filter((m) => {
      if (region && m.region !== region) return false;
      if ((tab === "관리비" || tab === "협회비") && m.chargeType !== tab) return false;
      if (q) { const s = q.toLowerCase();
        if (!(m.name.includes(q) || m.carNo.toLowerCase().includes(s))) return false; }
      return true;
    });
    r = [...r].sort((a, b) => {
      if (sort === "due") return CALC.dueAmount(b) - CALC.dueAmount(a);
      if (sort === "unpaid") return CALC.unpaidMonths(b) - CALC.unpaidMonths(a);
      if (sort === "oldpay") {
        const da = CALC.lastPayDate(a) || "0000"; const db = CALC.lastPayDate(b) || "0000";
        return da < db ? -1 : da > db ? 1 : 0;
      }
      return 0;
    });
    return r;
  }, [liveMembers, region, tab, q, sort]);

  const tabCount = (t) => liveMembers.filter((m) => t === "전체" || m.chargeType === t).length;

  // ---- KPI ----
  const incomeThisMonth = liveMembers.reduce((s, m) =>
    s + (m.payments || []).filter((p) => CALC.sameMonth(p.date)).reduce((a, p) => a + p.amount, 0), 0);
  const totalDue = liveMembers.reduce((s, m) => s + CALC.dueAmount(m), 0);
  const overdueCount = liveMembers.filter((m) => CALC.dueAmount(m) > 0 && (m.dueOverride != null || CALC.unpaidMonths(m) >= 1)).length;
  const newThisMonth = liveMembers.filter((m) => CALC.sameMonth(m.addedAt)).length;

  return (
    <>
      <div className="kpis">
        <div className="kpi">
          <div className="kpi__ico" style={{ background: "var(--green-soft)", color: "var(--green-ink)" }}><Icon name="wallet" size={20} /></div>
          <div className="kpi__label">이번달 수납액</div>
          <div className="kpi__val tnum">{CALC.wonNum(incomeThisMonth)}<small>원</small></div>
          <div className="kpi__delta flat">2026-06-01 ~ 06-02</div>
        </div>
        <div className="kpi">
          <div className="kpi__ico" style={{ background: "var(--red-soft)", color: "var(--red-ink)" }}><Icon name="coins" size={20} /></div>
          <div className="kpi__label">미수금 총액</div>
          <div className="kpi__val tnum">{CALC.wonNum(totalDue)}<small>원</small></div>
          <div className="kpi__delta down"><Icon name="alert" size={13} />전체 미납 합계</div>
        </div>
        <div className="kpi">
          <div className="kpi__ico" style={{ background: "var(--yellow-soft)", color: "var(--yellow-ink)" }}><Icon name="user" size={20} /></div>
          <div className="kpi__label">미납자 수</div>
          <div className="kpi__val tnum">{overdueCount}<small>명</small></div>
          <div className="kpi__delta flat">미납 1개월 이상</div>
        </div>
        <div className="kpi">
          <div className="kpi__ico" style={{ background: "var(--blue-soft)", color: "var(--blue-ink)" }}><Icon name="userplus" size={20} /></div>
          <div className="kpi__label">이번달 신규</div>
          <div className="kpi__val tnum">{newThisMonth}<small>명</small></div>
          <div className="kpi__delta up"><Icon name="check" size={13} />명단 자동 추가</div>
        </div>
      </div>

      <div className="tabs" style={{ marginBottom: 14 }}>
        {["전체", "관리비", "협회비"].map((t) => (
          <button key={t} className={"tab" + (tab === t ? " active" : "")} onClick={() => setTab(t)}>
            {t}<span className="pill">{tabCount(t)}</span>
          </button>
        ))}
        <div style={{ width: 1, height: 20, background: "var(--border-2)", margin: "0 4px" }}></div>
        <button className={"tab" + (tab === "폐업이력" ? " active" : "")} onClick={() => setTab("폐업이력")}>
          폐업·변경 이력
        </button>
      </div>

      {tab === "폐업이력" ? <ClosureHistory /> : (
      <>
      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={16} />
          <input placeholder="성명 · 차량번호 검색" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="select" value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">전체 지역</option>
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="due">미수금 많은순</option>
          <option value="unpaid">미납개월 많은순</option>
          <option value="oldpay">최근납부 오래된순</option>
        </select>
        <div className="toolbar__sp"></div>
        <span className="muted" style={{ fontSize: 12.5 }}>{rows.length}건</span>
        <button className="btn btn--ghost btn--sm" onClick={() => setManualAdd(true)}><Icon name="userplus" size={15} />수동 추가</button>
        <button className="btn btn--ghost btn--sm"><Icon name="download" size={15} />엑셀</button>
      </div>

      <div className="tablewrap">
        <div className="tscroll">
          <table className="dt">
            <thead><tr>
              <th>지역</th><th>차량번호</th><th>성명</th><th>부과유형</th>
              <th>발급·가입일</th>
              <th className="num">월 부과</th><th className="num">미납</th><th className="num">미수금액</th>
              <th>최근 납부</th><th className="ctr">자동이체</th>
            </tr></thead>
            <tbody>
              {rows.map((m) => {
                const unpaid = CALC.unpaidMonths(m);
                const due = CALC.dueAmount(m);
                return (
                  <tr key={m.id} className={(m.autopay ? "is-auto " : "") + "clickable"} onClick={() => setDetail(m)}>
                    <td className="muted">{m.region}</td>
                    <td className="nowrap"><span className="tnum">{m.carNo}</span></td>
                    <td><div className="cell-name">{m.name}
                      {m.autopay && <Icon name="refresh" size={12} style={{ color: "var(--green)", marginLeft: 5, verticalAlign: -2 }} />}
                      {CALC.is70(m) && <span className="badge badge--green" style={{ marginLeft: 5, height: 18, fontSize: 10 }}>70세</span>}</div>
                      <div className="cell-sub">{m.phone}</div></td>
                    <td><ChargeBadge type={m.chargeType} /></td>
                    <td className="muted nowrap tnum">{CALC.fmtDate(m.chargeType === "관리비" ? m.certDate : m.joinDate)}</td>
                    <td className="num tnum">{CALC.wonNum(CALC.monthlyAmount(m))}</td>
                    <td className="num tnum"><b style={{ color: unpaid > 0 ? "var(--red-ink)" : "var(--ink-3)" }}>{m.dueOverride != null ? "—" : unpaid}</b></td>
                    <td className="num"><span className={"cell-amt tnum " + (due > 0 ? "due" : "zero")}>{CALC.wonNum(due)}</span></td>
                    <td className="muted nowrap">{CALC.lastPayDate(m) || "—"}</td>
                    <td className="ctr">{m.autopay ? <span className="tag-auto"><Icon name="refresh" size={11} />자동</span> : <span className="muted">—</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && <Empty title="조회 결과가 없습니다" desc="검색어나 필터를 조정해 보세요." />}
        </div>
      </div>
      </>
      )}

      {detail && <MemberDetailModal member={liveMembers.find((m) => m.id === detail.id) || detail} onClose={() => setDetail(null)} />}
      {manualAdd && <ManualAddModal onClose={() => setManualAdd(false)} />}
    </>
  );
}

Object.assign(window, { ReceivablesView });
