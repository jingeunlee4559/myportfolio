import { useLayoutEffect, useRef } from "react";

// 정해진 크기(w × h)로 그린 장면을 놓인 자리의 너비에 맞춰 통째로 줄이거나 키웁니다.
// 장면 안에서는 글자·칸 크기를 px 그대로 쓰면 되고, 화면 크기가 바뀌어도 배치가 흐트러지지 않습니다.
// min: 자리가 w보다 좁을 때 글자를 줄이는 대신 장면의 너비를 이 값까지 좁힙니다. (좁은 휴대폰에서도 글자가 읽히게)
export default function Fit({ w, h, min = w, className = "", children, ...rest }) {
  const box = useRef(null), inner = useRef(null);
  useLayoutEffect(() => {
    const fit = () => {
      const have = box.current.clientWidth; if (!have) return;
      const iw = Math.max(min, Math.min(w, have)), k = have / iw, s = inner.current.style;
      s.width = `${iw}px`; s.transform = `scale(${k})`;
      inner.current.toggleAttribute("data-xs", iw < 350);
      box.current.style.aspectRatio = `${iw} / ${h}`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [w, h, min]);
  return (
    <div ref={box} className={`scn-fit ${className}`} style={{ aspectRatio: `${w} / ${h}` }} {...rest}>
      <div ref={inner} className="scn-in" style={{ width: w, height: h }}>{children}</div>
    </div>
  );
}
