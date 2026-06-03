/* =========================================================
   공용 UI 컴포넌트 + 아이콘
   ========================================================= */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* ---- 라인 아이콘 (feather 스타일, 단순 stroke) ---- */
const ICONS = {
  dashboard: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  collect: "M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4M4 6v12a2 2 0 0 0 2 2h14v-4M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4z",
  calendar: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  userplus: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6",
  coins: "M9 8a7 3 0 1 0 14 0 7 3 0 1 0-14 0M23 8v4c0 1.66-3.13 3-7 3s-7-1.34-7-3M1 12a7 3 0 1 0 14 0 7 3 0 1 0-14 0M1 12v4c0 1.66 3.13 3 7 3s7-1.34 7-3",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35",
  check: "M20 6L9 17l-5-5",
  checkcircle: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
  x: "M18 6L6 18M6 6l12 12",
  chevR: "M9 18l6-6-6-6",
  chevD: "M6 9l6 6 6-6",
  arrowR: "M5 12h14M12 5l7 7-7 7",
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z",
  alert: "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  filter: "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
  edit: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
  refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  move: "M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  bell: "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0",
  trend: "M23 6l-9.5 9.5-5-5L1 18M17 6h6v6",
  wallet: "M21 12V7H5a2 2 0 0 1 0-4h14v4M3 5v14a2 2 0 0 0 2 2h16v-5M18 12a2 2 0 0 0 0 4h4v-4h-4z",
  receipt: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1zM8 7h8M8 11h8M8 15h5",
};

function Icon({ name, size = 18, className = "", style }) {
  const d = ICONS[name];
  return (
    <svg className={"ico " + className} width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"
      strokeLinejoin="round" style={style} aria-hidden="true">
      {d && d.split("M").filter(Boolean).map((seg, i) => <path key={i} d={"M" + seg} />)}
    </svg>
  );
}

/* ---- 부과유형 배지 ---- */
function ChargeBadge({ type }) {
  if (type === "관리비") return <span className="badge badge--blue"><span className="dot"></span>관리비</span>;
  if (type === "협회비") return <span className="badge badge--violet"><span className="dot"></span>협회비</span>;
  return <span className="badge badge--gray">부과없음</span>;
}

function MemberKindBadge({ kind }) {
  return kind === "택배"
    ? <span className="badge badge--yellow">택배</span>
    : <span className="badge badge--pink">개인</span>;
}

/* ---- 모달 ---- */
function Modal({ title, sub, onClose, children, footer, wide }) {
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={"modal" + (wide ? " wide" : "")}>
        <div className="modal__head">
          <div>
            <h2>{title}</h2>
            {sub && <div className="sub">{sub}</div>}
          </div>
          <button className="modal__x" onClick={onClose} aria-label="닫기"><Icon name="x" size={18} /></button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ---- 읽기전용 정보 셀 그리드 ---- */
function ReadGrid({ items }) {
  return (
    <div className="ro">
      {items.map((it, i) => (
        <div className="ro__cell" key={i} style={it.span ? { gridColumn: "1 / -1" } : null}>
          <div className="k">{it.k}</div>
          <div className={"v " + (it.tone || "")}>{it.v}</div>
        </div>
      ))}
    </div>
  );
}

/* ---- 토스트 ---- */
const ToastCtx = React.createContext(() => {});
function ToastHost({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((msg, icon = "checkcircle") => {
    const id = Math.random().toString(36).slice(2);
    setItems((a) => [...a, { id, msg, icon }]);
    setTimeout(() => setItems((a) => a.filter((x) => x.id !== id)), 2800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toast-wrap">
        {items.map((t) => (
          <div className="toast" key={t.id}>
            <Icon name={t.icon} size={17} /><span>{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
function useToast() { return React.useContext(ToastCtx); }

/* ---- 빈 상태 ---- */
function Empty({ icon = "search", title, desc }) {
  return (
    <div className="empty">
      <div className="empty__ico"><Icon name={icon} size={54} /></div>
      <h3>{title}</h3>
      {desc && <p>{desc}</p>}
    </div>
  );
}

Object.assign(window, {
  Icon, ChargeBadge, MemberKindBadge, Modal, ReadGrid,
  ToastHost, ToastCtx, useToast, Empty,
  useState, useEffect, useRef, useMemo, useCallback,
});
