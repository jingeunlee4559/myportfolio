import { useLayoutEffect, useRef } from "react";

// 정해진 크기(w × h)로 그린 장면을 놓인 자리의 너비에 맞춰 통째로 줄이거나 키웁니다.
// 장면 안에서는 글자·칸 크기를 px 그대로 쓰면 되고, 화면 크기가 바뀌어도 배치가 흐트러지지 않습니다.
export default function Fit({ w, h, className = "", children, ...rest }) {
  const box = useRef(null), inner = useRef(null);
  useLayoutEffect(() => {
    const fit = () => { inner.current.style.transform = `scale(${box.current.clientWidth / w})`; };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={box} className={`scn-fit ${className}`} style={{ aspectRatio: `${w} / ${h}` }} {...rest}>
      <div ref={inner} className="scn-in" style={{ width: w, height: h }}>{children}</div>
    </div>
  );
}
