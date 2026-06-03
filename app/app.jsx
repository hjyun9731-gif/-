/* =========================================================
   앱 셸 — 사이드바 / 탑네비, 라우팅, Tweaks
   ========================================================= */
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "nav": "rail",
  "accent": "#3D7BF4",
  "autopayShade": "#E3F5EC",
  "rowHeight": 56,
  "font": "Noto Sans KR"
}/*EDITMODE-END*/;

const NAV = [
  { group: "미수금 관리", items: [
    { id: "receivables", label: "미수금 명단", icon: "list" },
    { id: "upload", label: "통장 업로드", icon: "upload" },
    { id: "collections", label: "추심대상 목록", icon: "collect" },
    { id: "monthly", label: "월별 현황", icon: "calendar" },
  ]},
  { group: "회원", items: [
    { id: "register", label: "신규등록 (예정자)", icon: "userplus" },
  ]},
];

const VIEWS = {
  receivables: { title: "미수금 명단", sub: "전체·관리비·협회비·폐업이력 탭 — 미납개월·미수금액 실시간 계산", C: () => <ReceivablesView /> },
  upload: { title: "통장 업로드 — 납부 처리", sub: "농협 거래내역 자동매칭 → 담당자 확인 후 승인", C: () => <UploadView /> },
  collections: { title: "추심대상 목록", sub: "폐업·탈퇴·양도 후 미수금 잔액 보유자 · 연락결과 기록", C: () => <CollectionsView /> },
  monthly: { title: "월별 변동 현황", sub: "부과대수 엑셀 대체 — 신규·폐지·양도·이관 자동 집계", C: () => <MonthlyView /> },
  register: { title: "신규등록 · 예정자", sub: "인가일자 입력 → 미수금 명단 자동 등록", C: () => <RegisterView /> },
};

function Shell() {
  const { liveMembers, collections, pending } = useStore();
  const [view, setView] = useState("receivables");
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty("--accent", t.accent);
    // derive soft + ink from accent
    r.setProperty("--accent-soft", hexToSoft(t.accent));
    r.setProperty("--accent-ink", hexToInk(t.accent));
    r.setProperty("--autopay-shade", t.autopayShade);
    r.setProperty("--row-h", t.rowHeight + "px");
    r.setProperty("--cell-py", Math.max(8, (t.rowHeight - 28) / 2) + "px");
    document.body.style.fontFamily = `"${t.font}", system-ui, sans-serif`;
  }, [t]);

  const counts = {
    receivables: liveMembers.filter((m) => CALC.dueAmount(m) > 0).length,
    collections: collections.filter((c) => c.status !== "완납").length,
    register: pending.length,
  };
  const V = VIEWS[view];
  const topnav = t.nav === "top";

  const navItems = (cls) => NAV.map((g) => (
    <React.Fragment key={g.group}>
      {!topnav && <div className="rail__label">{g.group}</div>}
      <div className={topnav ? "flex" : ""} style={topnav ? { gap: 2 } : null}>
        {g.items.map((it) => (
          <div key={it.id} className={"navitem" + (view === it.id ? " active" : "")} onClick={() => setView(it.id)}>
            <Icon name={it.icon} size={18} />
            <span>{it.label}</span>
            {counts[it.id] > 0 && <span className={"count" + (it.id !== "receivables" ? "" : " warn")}>{counts[it.id]}</span>}
          </div>
        ))}
      </div>
    </React.Fragment>
  ));

  const brand = (
    <div className="rail__brand" style={topnav ? { padding: 0 } : null}>
      <div className="brand-mark">미</div>
      <div className="brand-txt"><b>미수금 관리</b><span>강원도 개인소형화물협회</span></div>
    </div>
  );

  return (
    <div className={"app" + (topnav ? " topnav" : "")}>
      {!topnav && (
        <aside className="rail">
          {brand}
          <div className="rail__group" style={{ flex: 1, overflowY: "auto" }}>{navItems()}</div>
          <div className="rail__foot">
            <div className="rail__user">
              <div className="avatar">관</div>
              <div><div className="nm">관리자 · 사무국</div><div className="rl">member-management-production</div></div>
            </div>
          </div>
        </aside>
      )}
      <div className="main">
        {topnav && (
          <div className="tnav">
            <div className="tnav__brand"><div className="brand-mark" style={{ width: 28, height: 28, fontSize: 13 }}>미</div>
              <b style={{ fontSize: 14 }}>미수금 관리</b></div>
            {navItems()}
            <div style={{ flex: 1 }}></div>
            <div className="avatar" style={{ width: 28, height: 28, fontSize: 12 }}>관</div>
          </div>
        )}
        <div className="topbar">
          <div>
            <h1>{V.title}</h1>
            <div className="sub">{V.sub}</div>
          </div>
          <div className="topbar__sp"></div>
          <div className="flex" style={{ gap: 8 }}>
            <span className="muted nowrap" style={{ fontSize: 12.5 }}><Icon name="calendar" size={14} style={{ verticalAlign: -2, marginRight: 4 }} />기준일 2026-06-02</span>
            <button className="iconbtn"><Icon name="bell" size={17} /></button>
          </div>
        </div>
        <div className="content">
          <V.C />
        </div>
      </div>

      <TweaksPanel>
        <TweakSection label="레이아웃" />
        <TweakRadio label="내비게이션" value={t.nav} options={["rail", "top"]}
          onChange={(v) => setTweak("nav", v)} />
        <TweakSection label="브랜드 / 색상" />
        <TweakColor label="포인트 색상" value={t.accent}
          options={["#3D7BF4", "#38B083", "#8B6FE8", "#F2789C", "#E9A93C"]}
          onChange={(v) => setTweak("accent", v)} />
        <TweakColor label="자동이체 음영" value={t.autopayShade}
          options={["#E3F5EC", "#E8F0FE", "#FCF1DC", "#FDEAF1", "#F4F5F7"]}
          onChange={(v) => setTweak("autopayShade", v)} />
        <TweakSection label="정보 밀도" />
        <TweakSlider label="행 높이" value={t.rowHeight} min={42} max={72} step={2} unit="px"
          onChange={(v) => setTweak("rowHeight", v)} />
        <TweakSection label="타이포그래피" />
        <TweakRadio label="한글 폰트" value={t.font} options={["Noto Sans KR", "Pretendard"]}
          onChange={(v) => setTweak("font", v)} />
      </TweaksPanel>
    </div>
  );
}

/* ---- accent → soft / ink derivation ---- */
function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function hexToSoft(h) { const [r, g, b] = hexToRgb(h); const mix = (c) => Math.round(c + (255 - c) * 0.88);
  return `rgb(${mix(r)},${mix(g)},${mix(b)})`; }
function hexToInk(h) { const [r, g, b] = hexToRgb(h); const dk = (c) => Math.round(c * 0.62);
  return `rgb(${dk(r)},${dk(g)},${dk(b)})`; }

function App() {
  return (
    <DataProvider>
      <ToastHost>
        <Shell />
      </ToastHost>
    </DataProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
