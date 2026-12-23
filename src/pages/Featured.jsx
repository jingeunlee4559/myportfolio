import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ScrollTrigger, NARROW_MQ, sortTriggers, lenisRef } from "../lib/gsap";
import { SIMPLE } from "../lib/env";
import { useMedia } from "../lib/media";

// 대표 프로젝트 화면을 화면 폭에 맞춰 고릅니다. 필요한 쪽만 내려받습니다.
//  · 휴대폰·태블릿, 그리고 PC에서 좁힌 창: 스크롤에 묶이지 않는 카드(MobileFeatured)
//  · 넓은 PC 창: 스크롤 장면(PCFeatured)
// 창 폭을 바꾸면 그 자리에서 바뀌고, 보고 있던 프로젝트로 다시 맞춥니다.
function loadMobile() { return import("./MobileFeatured.jsx"); }
function loadPC() { return import("./PCFeatured.jsx"); }
export const wantMobile = () => SIMPLE || window.matchMedia(NARROW_MQ).matches;
export const loadFeatured = (mobile) => (mobile ? loadMobile() : loadPC()).then((m) => ({ mobile, View: m.default }));

const jumpTo = (y) => { const l = lenisRef.current; if (l) { l.resize(); l.scrollTo(y, { immediate: true, force: true }); } else window.scrollTo(0, y); };
const topOf = (el) => el.getBoundingClientRect().top + window.scrollY;
const PIN_IN = 0.45; // 첫 장면은 앞부분이 첫 화면이라, 이만큼 지나야 프로젝트 설명이 보입니다.

const holds = (el, y) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom > y; };

// 지금 보고 있는 자리. 대표 프로젝트 안이면 어느 프로젝트인지, 그 아래면 어느 구역의 어디쯤인지를 기억합니다.
function whereAmI(box) {
  const mid = window.innerHeight / 2;
  if (box.getBoundingClientRect().bottom <= mid) {
    const el = [...document.querySelectorAll("section")].filter((s) => !box.contains(s) && holds(s, mid)).pop();
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { key: "below", el, part: (mid - r.top) / r.height };
  }
  const cur = [...box.querySelectorAll("[data-pj]")].filter((el) => el.getBoundingClientRect().top <= mid).pop();
  if (!cur) return { key: "top" };
  const r = cur.getBoundingClientRect();
  if (cur.dataset.pj === "stay" && cur.dataset.pin && -r.top / Math.max(1, r.height - window.innerHeight) < 0.25) return { key: "top" };
  return { key: cur.dataset.pj };
}
function goBack(box, at) {
  if (at.key === "below") return jumpTo(topOf(at.el) + at.el.offsetHeight * at.part - window.innerHeight / 2);
  const el = at.key !== "top" && box.querySelector(`[data-pj="${at.key}"]`);
  if (!el) return jumpTo(0);
  if (!el.dataset.pin) return jumpTo(topOf(el) - 40);
  jumpTo(topOf(el) + (at.key === "stay" ? (el.offsetHeight - window.innerHeight) * PIN_IN : 2));
}

export default function Featured({ first }) {
  const box = useRef(null), at = useRef(null), swapped = useRef(false);
  const [now, setNow] = useState(first);
  const narrow = useMedia(NARROW_MQ), mobile = SIMPLE || narrow;

  useEffect(() => {
    if (mobile === now.mobile) return;
    let off = false;
    loadFeatured(mobile).then((next) => { if (off) return; swapped.current = true; setNow(next); });
    return () => { off = true; };
  }, [mobile, now.mobile]);

  // 스크롤이 멈출 때마다 자리를 기억해 두고, 창 폭을 바꾼 뒤 다른 곳을 보고 있으면 그 자리로 되돌립니다.
  useEffect(() => {
    let timer, idle, last = null, w = window.innerWidth;
    const note = () => { if (!at.current && window.innerWidth === w) last = whereAmI(box.current); };
    const onScroll = () => { clearTimeout(idle); idle = setTimeout(note, 150); };
    const settle = () => {
      const saved = at.current, cur = whereAmI(box.current); at.current = null;
      if (saved && (saved.key === "below" || cur?.key !== saved.key)) goBack(box.current, saved);
      last = saved;
    };
    const on = () => {
      if (window.innerWidth === w) return; // 휴대폰 주소창이 접히는 것처럼 높이만 바뀐 때
      w = window.innerWidth;
      if (!at.current) at.current = last || whereAmI(box.current);
      clearTimeout(timer); timer = setTimeout(settle, 500);
    };
    window.addEventListener("resize", on, true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(timer); clearTimeout(idle); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", on, true); };
  }, []);

  // 화면이 바뀐 직후: 아래 장면들의 스크롤 위치를 다시 계산하고 보던 자리로 돌아갑니다.
  useLayoutEffect(() => {
    if (!swapped.current) return;
    swapped.current = false;
    sortTriggers(); ScrollTrigger.refresh();
    if (at.current) goBack(box.current, at.current);
    ScrollTrigger.update();
  }, [now]);

  return <div ref={box} data-nav="project"><now.View /></div>;
}
