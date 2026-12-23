import Fit from "./Fit";
import "./scenes.css";

// 한옥 예약 장면: 화면 하나 안에서 예약 한 건이 날짜 선택부터 확정까지 진행되고,
// 마지막에 두 손님이 같은 방을 동시에 신청하는 장면이 나옵니다.
// 실제 화면이 아니라 가상의 이름과 데이터로 새로 그린 화면입니다.
//   frame 0 달력 · 1 날짜 선택 · 2 요금 확인 · 3 신청 · 4 관리자 승인 · 5 확정 · 6 두 사람이 신청 중 · 7 한 건만 저장
// compact(휴대폰): 달력·요금·관리자 화면을 나란히 두지 않고 지금 단계의 것 하나만 크게 보여줍니다.
export const STAY_RAIL = ["날짜 선택", "요금 확인", "신청", "관리자 승인", "확정"];
const FULL_DAYS = [5, 19, 24, 25];

const Roof = () => (
  <svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect width="360" height="150" fill="#e2a469" /><rect width="360" height="70" fill="#8a5a4a" opacity=".55" />
    <circle cx="70" cy="40" r="15" fill="#ffe9c2" /><path d="M0 112Q70 70 150 100T360 90V150H0Z" fill="#6c4b45" opacity=".6" />
    <rect x="98" y="84" width="196" height="50" fill="#f7ead6" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={106 + i * 47} y="92" width="38" height="42" fill="#ffdf9e" stroke="#8a5830" strokeWidth="4" />)}
    <path d="M58 86Q96 74 116 40H276Q296 74 334 86Q196 98 58 86Z" fill="#3b332e" /><rect x="112" y="35" width="168" height="8" rx="4" fill="#2b2521" />
    <rect y="134" width="360" height="16" fill="#5d4a3a" />
  </svg>
);

function Calendar({ frame }) {
  const picked = frame >= 1;
  return (
    <div className="sy-card sy-cal">
      <h4>2026년 12월</h4>
      <div className="sy-grid">
        {"일월화수목금토".split("").map((d) => <span key={d} className="sy-wd">{d}</span>)}
        <i /><i />
        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
          const role = picked && d === 11 ? "입실" : picked && d === 13 ? "퇴실" : "";
          const full = FULL_DAYS.includes(d);
          return (
            <span key={d} className={`sy-day ${d < 4 ? "past" : ""} ${full ? "full" : ""} ${role ? "sel" : ""} ${picked && d === 12 ? "mid" : ""}`} style={{ "--d": `${Math.max(0, d - 11) * 0.12}s` }}>
              <b>{d}</b>{d >= 4 && <small>{role || (full ? "마감" : `잔여 ${(d % 3) + 1}`)}</small>}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Panel({ frame }) {
  const state = frame >= 5 ? "확정" : "승인 대기";
  return (
    <div className="sy-card sy-panel">
      <div className="sy-ph"><Roof /></div>
      <h4>안채 <small>{frame >= 1 ? "12월 11일 ~ 13일 · 2박" : "최대 4명"}</small></h4>
      <div className="sy-swap">
        <p className={`sy-hint ${frame < 2 ? "on" : ""}`}>{frame < 1 ? "입실일과 퇴실일을 고르세요" : "빈 날짜입니다. 요금을 확인하세요"}</p>
        <div className={`sy-fee ${frame === 2 ? "on" : ""}`}>
          <p style={{ "--i": 0 }}><span>12월 11일 (금)</span><b>140,000원</b></p>
          <p style={{ "--i": 1 }}><span>12월 12일 (토)</span><b>160,000원</b></p>
          <p style={{ "--i": 2 }} className="tot"><span>합계</span><b>300,000원</b></p>
        </div>
        <div className={`sy-done ${frame >= 3 ? "on" : ""}`}>
          <em className={frame >= 5 ? "ok" : ""}>{state}</em>
          <b>{frame >= 5 ? "예약이 확정되었습니다" : "예약을 신청했습니다"}</b>
          <span>{frame >= 5 ? "12월 11일에 만나요" : "입금을 확인하면 예약이 확정됩니다"}</span>
        </div>
      </div>
      <span className={`sy-btn ${frame === 2 ? "hot" : ""} ${frame >= 3 ? "gone" : ""}`}>예약 신청</span>
    </div>
  );
}

const ROWS = [["김○○", "안채", "12.11 ~ 12.13"], ["이○○", "사랑채", "12.09 ~ 12.10"], ["박○○", "별채", "12.12 ~ 12.13"]];
function Admin({ frame }) {
  return (
    <div className="sy-card sy-admin">
      <h4>예약 목록 <small>관리자</small></h4>
      {ROWS.map(([who, room, date], i) => {
        const ok = i === 2 || (i === 0 && frame >= 5);
        return (
          <div key={who} className={`sy-row ${i === 0 ? "me" : ""}`}>
            <p><b>{who}</b><span>{room} · {date}</span></p>
            <em className={ok ? "ok" : ""}>{ok ? "확정" : "승인 대기"}</em>
            {i === 0 && <div className="sy-act"><span>입금 확인 <b>300,000원</b></span><i className={frame >= 5 ? "off" : ""}>{frame >= 5 ? "승인 완료" : "승인"}</i></div>}
          </div>
        );
      })}
    </div>
  );
}

function Guest({ who, end, win }) {
  return (
    <div className={`sy-guest ${end ? (win ? "win" : "lose") : ""}`}>
      <b className="sy-face">{who}</b>
      <h4>손님 {who}</h4>
      <p>안채 · 12월 11일</p>
      <div className="sy-msg">{!end ? <span>신청하는 중</span> : win ? <><b>신청이 접수되었습니다</b><span>승인 대기</span></> : <><b>방금 마감되었습니다</b><span>날짜를 다시 골라 주세요</span></>}</div>
    </div>
  );
}

export default function StayStage({ frame, compact = false, min }) {
  const race = frame >= 6, end = frame >= 7;
  const now = race ? 5 : frame; // 진행 줄에서 켜진 칸 수
  return (
    <Fit min={min} w={compact ? 400 : 1000} h={compact ? 520 : 620} className="scn-round" role="img" aria-label="한옥 예약: 날짜 선택, 요금 확인, 신청, 관리자 승인, 확정으로 이어지고 같은 방을 동시에 신청하면 한 건만 저장되는 재구성 화면">
      <div className={`sy ${compact ? "sy-m" : ""} ${race ? "is-race" : ""}`} data-f={frame} aria-hidden="true">
        <div className="sy-top">
          <ol className="sy-rail" style={{ "--p": Math.max(0, now - 1) / 4 }}>
            {STAY_RAIL.map((t, i) => <li key={t} className={`${i < now ? "on" : ""} ${i === now - 1 ? "cur" : ""}`}><i>{i + 1}</i><span>{t}</span></li>)}
          </ol>
          <h3>같은 방을 두 사람이 동시에 신청하면</h3>
        </div>
        <div className="sy-body">
          <Calendar frame={frame} />
          <Admin frame={frame} />
          <Panel frame={frame} />
        </div>
        <div className="sy-race">
          <Guest who="A" end={end} win />
          <div className={`sy-slot ${end ? "end" : ""}`}>
            <small>안채 · 12월 11일</small>
            <div><i className="a">A 신청</i><i className="b">B 신청</i></div>
            <b>{end ? "한 건만 저장" : "빈자리 1개"}</b>
          </div>
          <Guest who="B" end={end} />
        </div>
        <span className="scn-rec">재구성한 화면 · 가상 데이터</span>
      </div>
    </Fit>
  );
}
