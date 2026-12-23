import Fit from "./Fit";
import "./scenes.css";

// 가맹점 발주 장면: 점주의 몰, 본사 관리자, 기사 휴대폰을 나란히 놓고 주문 한 건이 세 화면을 지나갑니다.
// 실제 화면이 아니라 가상의 이름과 데이터로 새로 그린 화면입니다.
//   frame 0 처음 · 1 문장 입력 · 2 확인 카드 · 3 본사에 도착 · 4 승인과 기사 배정 · 5 기사에게 알림 · 6 배송 중 · 7 배송 완료
// compact(휴대폰): 세 화면 중 지금 주문이 있는 화면 하나만 크게 보여줍니다.
const STATUS = ["", "", "확인 중", "신규", "승인", "승인", "배송 중", "배송 완료"];
const KIND = ["", "", "w", "w", "c", "c", "g", "d"];
export const orderAt = (frame) => (frame < 3 ? 0 : frame < 5 ? 1 : 2); // 주문이 있는 화면

const Onion = () => <svg viewBox="0 0 100 100"><circle cx="50" cy="56" r="28" fill="#e3a857" /><path d="M50 28q-6-12-2-20M50 28q5-10 11-14" stroke="#b9803a" strokeWidth="4" fill="none" /><path d="M50 30q-22 24 0 54M50 30q22 24 0 54" stroke="#c98d40" strokeWidth="3" fill="none" /></svg>;
const Leek = () => <svg viewBox="0 0 100 100"><path d="M30 86L58 34" stroke="#cfdcb4" strokeWidth="13" strokeLinecap="round" /><path d="M52 46L64 14M55 42L82 22M52 46L48 14" stroke="#4c9a4a" strokeWidth="9" strokeLinecap="round" /></svg>;
const Photo = () => (
  <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice"><rect width="200" height="120" fill="#d8e6e3" /><rect y="88" width="200" height="32" fill="#b9cbc6" /><rect x="22" y="10" width="62" height="80" rx="3" fill="#8aa7a1" /><rect x="88" y="52" width="76" height="52" fill="#d3a26a" /><rect x="120" y="52" width="12" height="52" fill="#f1d9b4" /><rect x="58" y="72" width="46" height="34" fill="#c08f58" /><rect x="77" y="72" width="8" height="34" fill="#ecd2ab" /></svg>
);

function Mall({ f }) {
  return (
    <div className="od-scr">
      <header>챗봇 주문<small>예시 3호점</small></header>
      <div className="od-chat">
        <p className="od-bot0">무엇을 주문할까요?</p>
        <p className={`od-me ${f >= 1 ? "on" : ""}`}>양파 두 망이랑 대파 3키로</p>
        <div className={`od-ok ${f >= 2 ? "on" : ""}`}>
          <b>이렇게 주문할까요?</b>
          <p style={{ "--i": 0 }}><i><Onion /></i>양파<em>2망</em></p>
          <p style={{ "--i": 1 }}><i><Leek /></i>대파<em>3kg</em></p>
          <span className={`od-btn ${f >= 3 ? "off" : ""}`}>{f >= 3 ? "주문했습니다" : "주문하기"}</span>
        </div>
      </div>
      <footer>{f < 1 ? "주문할 품목을 문장으로 써 보세요" : "메시지 입력"}</footer>
    </div>
  );
}

function Hq({ f }) {
  return (
    <div className="od-scr">
      <header>주문 관리<small>본사 관리자</small></header>
      <div className="od-list">
        <div className={`od-row new ${f >= 3 ? "on" : ""}`}><p><b>예시 3호점</b><span>양파 외 1건 · 챗봇</span></p><em className={`od-st ${KIND[Math.max(3, f)]}`}>{STATUS[Math.max(3, f)]}</em></div>
        <div className="od-row"><p><b>예시 4호점</b><span>달걀 외 3건 · 몰</span></p><em className="od-st g">배송 중</em></div>
        <div className={`od-row last ${f >= 3 ? "out" : ""}`}><p><b>예시 5호점</b><span>대파 외 5건 · 몰</span></p><em className="od-st d">배송 완료</em></div>
      </div>
      <div className={`od-drv ${f >= 3 ? "on" : ""}`}>
        <h5>배송 기사</h5>
        <p className={f >= 4 ? "pick" : ""}><i>박</i>박○○ 기사<span>{f >= 4 ? "배정됨" : "오늘 3건"}</span></p>
        <p><i>오</i>오○○ 기사<span>오늘 5건</span></p>
        <span className={`od-btn ${f >= 4 ? "off" : ""}`}>{f >= 4 ? "승인 · 기사 배정 완료" : "주문 승인"}</span>
      </div>
    </div>
  );
}

function Driver({ f }) {
  return (
    <div className="od-scr">
      <header>내 배송<small>{f >= 5 ? "1건" : "0건"}</small></header>
      <p className={`od-none ${f < 5 ? "on" : ""}`}>배정된 배송이 없습니다</p>
      <div className={`od-push ${f === 5 ? "on" : ""}`}><b>새 배송이 배정되었습니다</b><span>예시 3호점 · 양파 외 1건</span></div>
      <div className={`od-job ${f >= 5 ? "on" : ""} ${f >= 6 ? "up" : ""}`}>
        <p><b>예시 3호점</b><em className={`od-st ${f >= 7 ? "d" : f >= 6 ? "g" : "w"}`}>{f >= 7 ? "완료" : f >= 6 ? "배송 중" : "확인 전"}</em></p>
        <span>양파 2망, 대파 3kg</span>
        <div className={`od-pic ${f >= 7 ? "on" : ""}`}><Photo /></div>
        <span className={`od-btn ${f >= 7 ? "off" : ""}`}>{f >= 7 ? "사진 1장 · 배송 완료" : f >= 6 ? "배송 완료" : "확인하기"}</span>
      </div>
    </div>
  );
}

const WINS = [["점주", "가맹점 몰", Mall], ["본사", "관리자", Hq], ["기사", "휴대폰", Driver]];

export default function OrderStage({ frame, compact = false, min, ...rest }) {
  const at = orderAt(frame);
  return (
    <Fit className="scn-open" min={min} w={compact ? 320 : 940} h={compact ? 526 : 590} role="img" aria-label="가맹점 발주: 점주가 챗봇에 쓴 주문이 본사 승인과 기사 배정을 거쳐 배송 완료까지 세 화면을 지나가는 재구성 화면" {...rest}>
      <div className={`od ${compact ? "od-m" : ""}`} data-f={frame} data-at={frame ? at : "all"} aria-hidden="true">
        {WINS.map(([who, where, Body], i) => (
          <div key={who} className={`od-win od-w${i} ${frame === 0 || at === i ? "on" : ""}`}>
            <p className="od-who"><b>{who}</b>{where}</p>
            <div className="od-dev"><Body f={frame} /></div>
          </div>
        ))}
        <div className="od-track"><i /><i /><i /><div className={`od-tk ${frame >= 2 ? "on" : ""}`}><b>양파 2망 · 대파 3kg</b><em className={`od-st ${KIND[frame]}`}>{STATUS[frame]}</em></div></div>
        <span className="scn-rec">재구성한 화면 · 가상 데이터</span>
      </div>
    </Fit>
  );
}
