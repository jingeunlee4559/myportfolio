import { useSyncExternalStore } from "react";

// 화면 폭 조건이 지금 맞는지. 창 크기를 바꾸면 바로 다시 그려집니다.
export function useMedia(query) {
  return useSyncExternalStore(
    (on) => { const m = window.matchMedia(query); m.addEventListener("change", on); return () => m.removeEventListener("change", on); },
    () => window.matchMedia(query).matches,
  );
}

// PC 장면에서 화면 여러 개를 나란히 두면 글자가 너무 작아지는 폭. 이 폭까지는 지금 단계의 화면 하나만 크게 보여줍니다.
// index.css와 scenes.css의 같은 조건(max-width: 1240px)과 맞춰 둡니다.
export const COMPACT_MQ = "(max-width: 1240px)";
