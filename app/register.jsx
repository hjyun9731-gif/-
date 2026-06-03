/* =========================================================
   신규 회원 등록 (예정자 → 인가일자 → 미수금 명단 자동 추가)
   ========================================================= */
function RegisterModal({ pending, onClose }) {
  const { registerMember } = useStore();
  const toast = useToast();
  const [kind, setKind] = useState(pending.suggestKind);
  const [assoc, setAssoc] = useState(pending.suggestKind === "개인");
  const [approveDate, setApproveDate] = useState(CALC.fmtDate(CALC.TODAY));
  const [certDate, setCertDate] = useState(CALC.fmtDate(CALC.TODAY));
  const [joinDate, setJoinDate] = useState(CALC.fmtDate(CALC.TODAY));
  const [autopay, setAutopay] = useState(false);

  // 부과유형 자동 판별 (명세 3.2)
  let chargeType = null;
  if (kind === "택배") chargeType = assoc ? "협회비" : "관리비";
  else chargeType = assoc ? "협회비" : null; // 개인 미가입 = 부과없음

  const preview = chargeType ? {
    ...pending, kind, assoc, chargeType, autopay,
    certDate: chargeType === "관리비" ? certDate : null,
    joinDate: chargeType === "협회비" ? joinDate : null,
  } : null;
  const monthly = preview ? CALC.monthlyAmount(preview) : 0;
  const start = preview ? CALC.chargeStart(preview) : null;

  const submit = () => {
    if (!chargeType) {
      registerMember({ ...pending, kind, assoc, chargeType: null, _pendingId: pending.id, autopay: false, certDate: null, joinDate: null });
      toast(`${pending.name}님 등록 완료 — 부과 없음 (미수금 명단 미추가)`);
    } else {
      registerMember({ id: "M" + Date.now(), ...preview, _pendingId: pending.id });
      toast(`${pending.name}님 미수금 명단 자동 추가 — ${chargeType} ${CALC.won(monthly)}/월`);
    }
    onClose();
  };

  return (
    <Modal title="신규 등록 처리" sub={`예정자 · ${pending.name} · ${pending.carNo}`} onClose={onClose} wide
      footer={<>
        <div className="sp"></div>
        <button className="btn btn--ghost" onClick={onClose}>취소</button>
        <button className="btn btn--pri" onClick={submit}><Icon name="userplus" size={15} />등록 완료</button>
      </>}>
      <ReadGrid items={[
        { k: "지역", v: pending.region }, { k: "차량번호", v: pending.carNo },
        { k: "핸드폰", v: pending.phone }, { k: "주민등록번호", v: pending.rrn },
        { k: "주소", v: pending.addr, span: true },
      ]} />

      <div className="grid2" style={{ marginTop: 16 }}>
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

      <div className="grid2" style={{ marginTop: 14 }}>
        <div className="field" style={{ margin: 0 }}><label>인가일자</label>
          <input className="in" type="date" value={approveDate} onChange={(e) => setApproveDate(e.target.value)} /></div>
        {chargeType === "관리비"
          ? <div className="field" style={{ margin: 0 }}><label>자격증명 발급일자</label>
              <input className="in" type="date" value={certDate} onChange={(e) => setCertDate(e.target.value)} /></div>
          : chargeType === "협회비"
          ? <div className="field" style={{ margin: 0 }}><label>가입일자</label>
              <input className="in" type="date" value={joinDate} onChange={(e) => setJoinDate(e.target.value)} /></div>
          : <div className="field" style={{ margin: 0 }}><label>비고</label><input className="in" placeholder="부과 없음" readOnly /></div>}
      </div>

      {chargeType === "협회비" && (
        <label className="flex" style={{ marginTop: 14, cursor: "pointer", gap: 8 }}>
          <input type="checkbox" checked={autopay} onChange={(e) => setAutopay(e.target.checked)} style={{ width: 16, height: 16 }} />
          <span style={{ fontSize: 13, fontWeight: 600 }}>자동이체 등록</span>
        </label>
      )}

      <div className="sect-h"><h2>자동 판별 결과</h2><div className="ln"></div></div>
      {chargeType ? (
        <>
          <div className="flex" style={{ gap: 8, marginBottom: 12 }}>
            <MemberKindBadge kind={kind} />
            <ChargeBadge type={chargeType} />
            {assoc && <span className="badge badge--gray">협회가입</span>}
            {preview && CALC.is70(preview) && <span className="badge badge--green">70세</span>}
          </div>
          <div className="calcband" style={{ marginTop: 0 }}>
            <div className="calcband__seg"><div className="k">부과 유형</div><div className="v" style={{ fontSize: 15 }}>{chargeType}</div></div>
            <div className="calcband__seg"><div className="k">월 부과금액</div><div className="v tnum" style={{ color: "var(--accent-ink)" }}>{CALC.wonNum(monthly)}</div></div>
            <div className="calcband__arrow"><Icon name="arrowR" size={15} /></div>
            <div className="calcband__seg"><div className="k">부과 시작일</div><div className="v tnum" style={{ fontSize: 15 }}>{CALC.fmtDate(start)}</div></div>
          </div>
          <div className="badge badge--green" style={{ height: "auto", padding: "9px 12px", lineHeight: 1.5, marginTop: 4 }}>
            <Icon name="checkcircle" size={14} />등록 완료 시 미수금 명단에 <b>자동 추가</b>됩니다 ({chargeType} {CALC.won(monthly)}/월,
            부과 시작 {CALC.fmtDate(start)})
          </div>
        </>
      ) : (
        <div className="badge badge--gray" style={{ height: "auto", padding: "9px 12px", lineHeight: 1.5 }}>
          <Icon name="alert" size={14} />개인회원 · 협회 미가입 → <b>부과 없음</b>. 미수금 명단에 추가되지 않습니다.
        </div>
      )}
    </Modal>
  );
}

function RegisterView() {
  const { pending } = useStore();
  const [sel, setSel] = useState(null);
  return (
    <div className="content--narrow">
      <div className="card" style={{ marginBottom: 18, background: "var(--accent-soft)", border: "none" }}>
        <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 12 }}>
          <Icon name="userplus" size={20} style={{ color: "var(--accent-ink)" }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: "var(--accent-ink)" }}>예정자 → 신규등록 → 미수금 자동 등록</div>
            <div style={{ fontSize: 12.5, color: "var(--accent-ink)", opacity: .8 }}>
              인가일자 입력 후 [등록 완료] 시 회원 유형·협회가입 여부에 따라 미수금 명단에 자동 반영됩니다.</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card__head"><Icon name="list" size={16} />
          <h3>예정자 목록</h3><div style={{ flex: 1 }}></div>
          <span className="muted" style={{ fontSize: 12 }}>{pending.length}명 대기</span></div>
        <table className="dt">
          <thead><tr><th>지역</th><th>차량번호</th><th>성명</th><th>핸드폰</th><th>제안 유형</th><th className="ctr">처리</th></tr></thead>
          <tbody>
            {pending.map((p) => (
              <tr key={p.id}>
                <td className="muted">{p.region}</td>
                <td className="tnum nowrap">{p.carNo}</td>
                <td className="cell-name">{p.name}</td>
                <td className="muted tnum">{p.phone}</td>
                <td><MemberKindBadge kind={p.suggestKind} /></td>
                <td className="ctr"><button className="btn btn--soft btn--sm" onClick={() => setSel(p)}>신규등록 처리</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {pending.length === 0 && <Empty icon="userplus" title="대기 중인 예정자가 없습니다" desc="모든 예정자가 등록 처리되었습니다." />}
      </div>
      {sel && <RegisterModal pending={sel} onClose={() => setSel(null)} />}
    </div>
  );
}

Object.assign(window, { RegisterView });
