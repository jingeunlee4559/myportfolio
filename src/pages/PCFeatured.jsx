import Story from "./Story";
import WebApp from "./WebApp";
import Chapter from "./Chapter";
import OrderChapter from "./OrderChapter";
import { CHAPTERS } from "../data/story";

// PC 대표 프로젝트 장면 묶음 (히어로 → 실무 2개 → Talaria, 웹·앱).
// 보여주는 방식은 프로젝트마다 다릅니다: 한옥 예약은 진행 과정, 가맹점 발주는 세 화면 나란히, Talaria는 노트북.
// 휴대폰·태블릿과 좁은 창은 MobileFeatured만 쓰므로, 이 파일과 장면 코드는 휴대폰에서 아예 내려받지 않습니다. (Featured.jsx 참고)
export default function PCFeatured() {
  return (
    <>
      <div data-pj="stay" data-pin="1"><Story /></div>
      <div data-pj="order" data-pin="1"><OrderChapter data={CHAPTERS.order} id="order" no={2} /></div>
      <div data-pj="talaria" data-pin="1"><Chapter data={CHAPTERS.talaria} id="talaria" no={1} /></div>
      <div data-pj="webapp" data-pin="1"><WebApp /></div>
    </>
  );
}
