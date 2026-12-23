import { useEffect, useRef, useState } from "react";
import { reduced } from "../../lib/env";
import StayStage from "./StayStage";
import OrderStage from "./OrderStage";

// 휴대폰·태블릿 카드에 들어가는 실무 프로젝트 장면. 스크롤에 묶지 않고, 보이는 동안 몇 초마다 다음 장면으로 넘어갑니다.
// 아래 단추를 누르면 그 단계로 가고 자동 넘김은 멈춥니다. '동작 줄이기' 설정이면 단추로만 넘깁니다.
const SCENES = {
  stay: { Stage: StayStage, frames: [1, 2, 3, 4, 5, 6, 7], seg: [["예약 신청", 1], ["관리자 승인", 4], ["동시 신청", 6]] },
  order: { Stage: OrderStage, frames: [1, 2, 3, 4, 5, 6, 7], seg: [["점주", 1], ["본사", 3], ["기사", 5]] },
};

export default function SceneCard({ kind, name, onOpen }) {
  const { Stage, frames, seg } = SCENES[kind];
  const box = useRef(null), stopped = useRef(false);
  const [frame, setFrame] = useState(kind === "order" ? 2 : 1);
  useEffect(() => {
    if (reduced || !("IntersectionObserver" in window)) return;
    let timer = 0;
    const busy = () => stopped.current || document.hidden || document.documentElement.classList.contains("mm-open") || document.querySelector(".pm-shell");
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => { if (!busy()) setFrame((f) => frames[(frames.indexOf(f) + 1) % frames.length]); }, 2400);
    }, { threshold: 0.6 });
    io.observe(box.current);
    return () => { io.disconnect(); clearInterval(timer); };
  }, [frames]);
  const cur = seg.reduce((a, [, f], i) => (frame >= f ? i : a), 0);
  // 단추로 고르면 그 단계의 결과가 보이는 장면으로 갑니다.
  const last = (i) => (i === seg.length - 1 ? 7 : seg[i + 1][1] - 1);
  return (
    <div ref={box} className={`mf-scene mf-scene-${kind}`}>
      <button type="button" className="mf-scene-b" onClick={onOpen} aria-label={`${name} 자세히 보기`}><Stage frame={frame} compact min={kind === "stay" ? 280 : 270} /></button>
      <div className="mf-seg">{seg.map(([t], i) => <button key={t} type="button" className={i === cur ? "on" : ""} aria-pressed={i === cur} onClick={() => { stopped.current = true; setFrame(last(i)); }}>{t}</button>)}</div>
    </div>
  );
}
