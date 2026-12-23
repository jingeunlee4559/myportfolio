import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "../lib/gsap";
import { guideZone } from "../lib/guide";
import { stableVH } from "../lib/env";
import { useMedia, COMPACT_MQ } from "../lib/media";
import { THEMES } from "../data/themes";
import ChapterText from "../components/ChapterText";
import OrderStage from "../components/scenes/OrderStage";

// 가맹점 발주(PC): 점주 · 본사 · 기사 화면을 나란히 놓고, 스크롤하면 주문 한 건이 세 화면을 차례로 지나갑니다.
// 장면(frame)이 바뀌는 진행도: 문장 입력 → 확인 카드 → 본사 도착 → 승인·배정 → 기사 알림 → 배송 중 → 완료
const AT = [0.08, 0.2, 0.33, 0.47, 0.6, 0.73, 0.86];
const stepOf = (f) => (f < 3 ? 0 : f < 5 ? 1 : 2);

export default function OrderChapter({ data, id, no }) {
  const wrap = useRef(null), sec = useRef(null), cur = useRef(0);
  const [frame, setFrame] = useState(0);
  const step = stepOf(frame), compact = useMedia(COMPACT_MQ);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: wrap.current, start: "top top", end: () => `+=${stableVH() * 2.2}`, pin: sec.current, scrub: 0.35, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: (st) => { const f = AT.filter((t) => st.progress >= t).length; if (f !== cur.current) { cur.current = f; setFrame(f); } },
        },
      }).fromTo(".bgw", { xPercent: 8 }, { xPercent: -28, duration: 1 }, 0);
      // 마침표 길잡이: 제목 끝 → 지금 단계 이름 끝
      guideZone(wrap.current, () => {
        const s = stepOf(cur.current), el = sec.current;
        return cur.current < 1 ? el.querySelector(".st-h2 .gd-p") : el.querySelectorAll(".st-steps .gd-p")[s];
      });
      // 화면에 들어오는 동안 세 화면이 왼쪽부터 차례로 올라옴
      gsap.timeline({ scrollTrigger: { trigger: wrap.current, start: "top 85%", end: "top 10%", scrub: 0.35 } })
        .fromTo(".od-dev", { y: (i) => 120 + i * 90 }, { y: 0, ease: "power2.out" }, 0)
        .fromTo(".chp-dev", { opacity: 0 }, { opacity: 1, ease: "power2.out" }, 0)
        .fromTo(".chp-text > *", { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: 0.08, ease: "power2.out" }, 0.15);
    }, sec);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrap}>
      <section ref={sec} id={id} className="chp chp-order" aria-label={`${data.name} 프로젝트`}>
        <p className="bgw" aria-hidden="true">{data.name}</p>
        <div className="chp-in">
          <div className="chp-dev">
            <div className="chp-glow" aria-hidden="true" style={{ "--gc": THEMES[data.idx].c }} />
            <OrderStage frame={compact ? Math.max(1, frame) : frame} compact={compact} data-cursor="보기" onClick={() => window.dispatchEvent(new CustomEvent("open-project", { detail: data.idx }))} />
          </div>
          <div className="chp-text"><ChapterText data={data} no={no} step={step} /></div>
        </div>
      </section>
    </div>
  );
}
