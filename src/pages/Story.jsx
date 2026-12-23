import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FaArrowRight, FaEnvelope, FaGithub } from "react-icons/fa6";
import { gsap, lenisRef } from "../lib/gsap";
import { STATIC_LAYOUT as reduced, onWidthResize, LITE_FX as lite, stableVH } from "../lib/env";
import { guide, guideZone } from "../lib/guide";
import { useMedia, COMPACT_MQ } from "../lib/media";
import { PROFILE } from "../data/profile";
import { WALL, CHAPTERS } from "../data/story";
import { THEMES } from "../data/themes";
import ChapterText from "../components/ChapterText";
import StayStage from "../components/scenes/StayStage";
import MailLine from "../components/MailLine";

// ───────────────────────────────────────────────────────────────
// 히어로 → 첫 프로젝트(한옥 예약)까지 한 번에 이어지는 장면.
//  1) 프로젝트 화면 30장이 비스듬한 벽처럼 흐르고, 그 위에 큰 문장
//  2) 스크롤하면 꽉 찬 화면이 둥근 카드로 줄어들며 예약 화면이 됨
//  3) 화면이 옆으로 비켜나고, 스크롤하면 그 안에서 예약 한 건이 날짜 선택부터 확정까지 진행됨. 끝에 동시 신청 장면
// 화면이 멈춘 채(고정) 스크롤 양에 따라 움직이므로, 올리면 거꾸로 되감깁니다.
// 창이 1240px보다 좁으면 지금 단계의 화면 하나만 크게 보여줍니다. 더 좁으면 이 장면 대신 MobileFeatured가 나옵니다. (Featured.jsx)
// ───────────────────────────────────────────────────────────────

const T = CHAPTERS.stay;
const COLS = 7;

// 장면(frame)이 바뀌는 진행도: 날짜 선택 → 요금 확인 → 신청 → 관리자 승인 → 확정 → 두 사람이 신청 → 한 건만 저장
const AT = [0.38, 0.46, 0.54, 0.62, 0.7, 0.79, 0.87];
const stepOf = (f) => (f < 4 ? 0 : f < 6 ? 1 : 2);
// 고정 구간 길이 (화면 높이의 몇 배)
const PIN = () => 3.6;
// 히어로에서 첫 프로젝트로 넘어가는 앞부분의 시각. 전체 길이의 앞 72%를 기준으로 적은 값을 실제 진행도로 바꿉니다.
const h = (t) => t * 0.72;

// 카드·노트북 화면이 놓일 자리는 CSS의 보이지 않는 자리표시(.st-slot-c, .st-slot-r)가 정합니다.
// JS는 그 자리를 읽어 오기만 하므로, 화면 크기가 바뀌어도 CSS가 정한 자리로 다시 맞춰집니다.
const E = gsap.parseEase("power2.inOut");
const mix = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, w: p.w + (q.w - p.w) * t, h: p.h + (q.h - p.h) * t });

// 메일 주소 한 줄: 누르면 주소가 복사되고 "복사됨"이 잠깐 보입니다. 옆 아이콘은 메일 앱 열기.

export default function Story() {
  const wrap = useRef(null), prog = useRef(0), frameRef = useRef(0);
  const sec = useRef(null), wall = useRef(null), screen = useRef(null), lap = useRef(null), vid = useRef(null);
  const [frame, setFrame] = useState(0);
  const step = stepOf(frame), compact = useMedia(COMPACT_MQ);
  const stRef = useRef(null), wallSync = useRef(null);

  // 히어로 문장 등장 (인트로가 끝난 뒤)
  useEffect(() => {
    const el = sec.current;
    if (!reduced) { gsap.set(el.querySelectorAll(".st-ln > span"), { yPercent: 110 }); el.classList.add("st-ready"); }
    const run = () => {
      const tl = gsap.timeline();
      tl.fromTo(el.querySelectorAll(".st-ln > span"), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.12, ease: "expo.out" })
        .fromTo(el.querySelector(".st-dot"), { scale: 0, y: -80 }, { scale: 1, y: 0, duration: 0.6, ease: "bounce.out" }, 0.95)
        .fromTo(el.querySelectorAll(".st-cta > *"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "expo.out" }, 1.2)
        .fromTo(el.querySelector(".st-cue"), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1.6);
    };
    if (reduced) return;
    if (window.__introDone) run(); else window.addEventListener("intro-done", run, { once: true });
    return () => window.removeEventListener("intro-done", run);
  }, []);

  // 벽이 천천히 흐름
  // 휴대폰 등 가벼운 기기에서는 큰 이미지 30장이 계속 움직이는 게 가장 큰 부담이라 멈춰 둡니다.
  // 컴퓨터에서도 벽이 화면 밖에 있으면 멈춰서 다른 장면을 방해하지 않게 합니다.
  useEffect(() => {
    if (reduced || lite) return;
    const tws = [...wall.current.querySelectorAll(".st-col")].map((col, i) => {
      const up = i % 2 === 0;
      return gsap.fromTo(col, { yPercent: up ? 0 : -50 }, { yPercent: up ? -50 : 0, duration: 46 + (i % 3) * 9, ease: "none", repeat: -1 });
    });
    let seen = true, moving = true;
    // 첫 화면을 떠나 카드로 줄어드는 동안에는 벽을 멈춰서 스크롤 장면에 힘을 씁니다.
    const sync = () => { const on = seen && prog.current < h(0.03); if (on !== moving) { moving = on; tws.forEach((t) => (on ? t.resume() : t.pause())); } };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
    io.observe(wall.current); wallSync.current = sync;
    return () => { io.disconnect(); wallSync.current = null; tws.forEach((t) => t.kill()); };
  }, []);

  // 스크롤 연출
  useLayoutEffect(() => {
    if (reduced) return;
    // K.a: 꽉 찬 화면 → 가운데 카드, K.b: 가운데 카드 → 옆 자리 (0~1)
    const K = { a: 0, b: 0 };
    let RC = null;
    const rel = (el) => { const r = el.getBoundingClientRect(), o = sec.current.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
    const measure = () => { const el = sec.current; RC = { F: { x: 0, y: 0, w: el.clientWidth, h: el.clientHeight }, C: rel(el.querySelector(".st-slot-c")), R: rel(el.querySelector(".st-slot-r")) }; };
    const apply = () => {
      if (!RC) measure();
      const W = RC.F.w, H = RC.F.h, a = E(K.a), bb = E(K.b);
      const S = mix(mix(RC.F, RC.C, a), RC.R, bb), r = 18 * a;
      wall.current.style.clipPath = `inset(${S.y}px ${W - S.x - S.w}px ${H - S.y - S.h}px ${S.x}px round ${r}px)`;
      Object.assign(screen.current.style, { left: `${S.x}px`, top: `${S.y}px`, width: `${S.w}px`, height: `${S.h}px` });
      const b = 5; // 창 테두리 두께
      Object.assign(lap.current.style, { left: `${S.x - b}px`, top: `${S.y - b}px`, width: `${S.w + b * 2}px`, height: `${S.h + b * 2}px`, borderRadius: `${r + b}px` });
    };
    const ctx = gsap.context(() => {
      measure(); apply();
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: wrap.current, start: "top top", end: () => `+=${stableVH() * PIN()}`, pin: sec.current, scrub: 0.35, anticipatePin: 1, invalidateOnRefresh: true,
          // 화면 크기가 바뀌면(휴대폰 ↔ 컴퓨터 포함) 시작·끝 자리를 다시 계산하고, 지금 진행도에 맞는 자리로 맞춤
          onRefresh: () => { measure(); apply(); },
          onUpdate: (st) => {
            const p = st.progress, f = AT.filter((t) => p >= t).length;
            prog.current = p; wallSync.current?.();
            sec.current.classList.toggle("st-past", p > h(0.06)); // 첫 화면을 지나면 SCROLL 표시를 확실히 끔
            if (f !== frameRef.current) { frameRef.current = f; setFrame(f); }
          },
        },
      });
      stRef.current = tl.scrollTrigger;
      // 마침표 길잡이: 히어로 문장 끝 마침표 → "불편을 찾는 것부터 해결까지, 그 과정을 담은 프로젝트입니다." → 첫 프로젝트 제목 끝 → 지금 단계 이름 끝
      const target = () => {
        const el = sec.current, p = prog.current, s = stepOf(frameRef.current);
        if (p < h(0.05)) return el.querySelector(".st-dot");
        if (p < h(0.31)) return el.querySelector(".st-bridge .gd-p");
        return p < AT[0] ? el.querySelector(".st-chap .st-h2 .gd-p") : el.querySelectorAll(".st-chap .st-steps .gd-p")[s];
      };
      guide.set(target);
      guideZone(wrap.current, target, { start: "top top", end: "bottom 40%", first: true });
      tl.fromTo(".st-cue", { opacity: 1 }, { opacity: 0, duration: h(0.02), immediateRender: false }, 0)
        .fromTo(".st-hero", { y: 0, opacity: 1 }, { y: -60, opacity: 0, duration: h(0.08), ease: "power2.in", immediateRender: false }, 0)
        // 꽉 찬 화면 → 둥근 카드
        .fromTo(K, { a: 0 }, { a: 1, duration: h(0.2), onUpdate: apply, immediateRender: false }, h(0.04))
        .fromTo(".st-wallin", { scale: 1.08 }, { scale: 0.9, duration: h(0.2), ease: "power2.inOut", immediateRender: false }, h(0.04))
        .fromTo(".st-shade", { opacity: 1 }, { opacity: 0.15, duration: h(0.16), immediateRender: false }, h(0.06))
        .fromTo(".st-bridge", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: h(0.08), immediateRender: false }, h(0.14))
        // 창 테두리가 생김
        .fromTo(lap.current, { opacity: 0 }, { opacity: 1, duration: h(0.06), immediateRender: false }, h(0.2))
        // 예약 화면은 "PROJECTS · 불편을 찾는 것부터…" 문구가 지나가고 창이 옆으로 비켜날 때 나타납니다.
        .fromTo(vid.current, { opacity: 0 }, { opacity: 1, duration: h(0.06), immediateRender: false }, h(0.35))
        .fromTo(".st-bridge", { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: h(0.06), immediateRender: false }, h(0.3))
        // 예약 화면이 다 나타나면 뒤의 그림 벽은 숨김 (가장자리로 비쳐 보이지 않고, 그리는 일도 줄어듦)
        .fromTo(".st-tilt, .st-shade", { visibility: "visible" }, { visibility: "hidden", duration: 0.001, immediateRender: false }, h(0.42))
        // 창이 비켜나고 설명이 나옴
        .fromTo(K, { b: 0 }, { b: 1, duration: h(0.12), onUpdate: apply, immediateRender: false }, h(0.34))
        .fromTo(".st-chap", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: h(0.08), immediateRender: false }, h(0.42))
        .fromTo(".st-glow", { opacity: 0 }, { opacity: 1, duration: h(0.1), immediateRender: false }, h(0.34));
      // 뒤에 깔린 큰 프로젝트 이름
      // (휴대폰·태블릿은 뒤에 흐르는 큰 글자를 생략: 화면이 작아 잘 보이지 않는데 매 프레임 움직여 부담)
      if (!lite) tl.fromTo(".st-bgw", { opacity: 0, xPercent: 10 }, { opacity: 1, xPercent: -10, duration: h(0.2), immediateRender: false }, h(0.34))
        .fromTo(".st-bgw", { xPercent: -10 }, { xPercent: -30, duration: 1 - h(0.54), immediateRender: false }, h(0.54));
      tl.to({}, { duration: 0.06 }, 0.94);
      // 화면 크기가 바뀌는 즉시 자리 다시 읽기 (스크롤 연출 전체 재계산은 ScrollTrigger가 이어서 함)
      const onResize = onWidthResize(() => { measure(); apply(); });
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }, sec);
    // 메뉴의 "프로젝트"·히어로 버튼 → 첫 프로젝트 설명이 다 보이는 지점으로
    const go = () => { const st = stRef.current; if (!st) return; const y = st.start + (st.end - st.start) * (AT[0] - 0.02); lenisRef.current ? lenisRef.current.scrollTo(y, { duration: lite ? 0.8 : 1.6 }) : window.scrollTo({ top: y, behavior: "smooth" }); };
    window.addEventListener("goto-project", go);
    return () => { window.removeEventListener("goto-project", go); ctx.revert(); };
  }, []);

  const cols = Array.from({ length: COLS }, (_, c) => { const list = Array.from({ length: 6 }, (_, k) => WALL[(c * 4 + k * 3) % WALL.length]); return [...list, ...list]; });

  return (
    <div ref={wrap}>
    <section ref={sec} id="top" className={`st-stage ${reduced ? "st-static" : ""}`} aria-label="소개 문장과 대표 프로젝트">
      <i className="st-slot st-slot-c" aria-hidden="true" /><i className="st-slot st-slot-r" aria-hidden="true" />
      <div ref={lap} className="st-lap st-lap-win" aria-hidden="true" />
      <div className="st-glow" aria-hidden="true" style={{ "--gc": THEMES[T.idx].c }} />
      <p className="bgw st-bgw" aria-hidden="true">{T.name}</p>
      <div ref={wall} className="st-wall">
        <div className="st-tilt" aria-hidden="true">
          <div className="st-wallin">
            {cols.map((list, c) => <div key={c} className="st-col">{list.map((src, k) => <img key={k} src={src} alt="" loading={c < 4 && k < 4 ? "eager" : "lazy"} decoding="async" />)}</div>)}
          </div>
        </div>
        <div className="st-shade" aria-hidden="true" />
        <div ref={screen} className="st-screen">
          <div ref={vid} className="st-win"><StayStage frame={frame} compact={compact} /></div>
        </div>
      </div>

      <div className="st-hero">
        <h1 aria-label="시작한 일에 마침표를 찍는 풀스택 웹 개발자 이진근입니다.">
          <span className="st-ln" aria-hidden="true"><span>시작한 일에</span></span>
          <span className="st-ln" aria-hidden="true"><span><span className="st-hl">마침표</span>를 찍는</span></span>
          <span className="st-ln" aria-hidden="true"><span>풀스택 웹 개발자 <br className="st-br" />{PROFILE.name}입니다<i className="st-dot" /></span></span>
        </h1>
        <div className="st-cta">
          <button type="button" className="st-btn st-btn-w" onClick={() => window.dispatchEvent(new Event("goto-project"))}>프로젝트 보기 <FaArrowRight aria-hidden="true" /></button>
          <a className="st-btn st-btn-o" href={PROFILE.githubPortfolio} target="_blank" rel="noopener noreferrer"><FaGithub aria-hidden="true" />GitHub</a>
          {PROFILE.email && <MailLine email={PROFILE.email} />}
        </div>
      </div>
      <div className="st-cue" aria-hidden="true"><i />SCROLL</div>

      <p className="st-bridge"><small>PROJECTS</small>불편을 찾는 것부터 해결까지,<br />그 과정을 담은 프로젝트입니다<i className="gd-p" aria-hidden="true" /></p>

      <div className="st-chap">
        <ChapterText data={T} no={1} step={step} />
      </div>
    </section>
    </div>
  );
}

