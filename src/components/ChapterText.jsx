import { FaArrowRight } from "react-icons/fa6";
import { projects } from "../data/projects";
import { kicker } from "../data/story";

// 대표 프로젝트 장면의 설명 칸: 번호 → 이름·배지 → 제목 → 단계 3줄 → 자세히 보기.
// 장면을 보여주는 방식은 프로젝트마다 달라도 이 칸은 모두 같은 모양을 씁니다.
export default function ChapterText({ data, no, step, all = false }) {
  const { period, award } = projects[data.idx].details;
  return (
    <>
      <p className="st-kicker">{kicker(no, data.work)}</p>
      <p className="st-eyebrow">{data.name}{data.work && <span className="st-aw">실무 · 1인 풀스택 · {period}</span>}{award && <span className="st-aw">{award}</span>}</p>
      <h2 className="st-h2">{data.title.map((t, i) => <span key={i} className="block">{t}{i === data.title.length - 1 && <i className="gd-p" aria-hidden="true" />}</span>)}</h2>
      <ol className="st-steps">{data.steps.map((s, k) => <li key={k} className={step === k || all ? "on" : ""}><b><em>{String(k + 1).padStart(2, "0")}</em>{s.title}<i className="gd-p" aria-hidden="true" /></b><span>{s.text}</span></li>)}</ol>
      <button type="button" className="st-more" onClick={() => window.dispatchEvent(new CustomEvent("open-project", { detail: data.idx }))}>자세히 보기 <FaArrowRight aria-hidden="true" /></button>
    </>
  );
}
