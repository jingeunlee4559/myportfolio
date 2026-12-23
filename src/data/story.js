// 스토리텔링(히어로 → 대표 프로젝트) 장면에 쓰는 데이터.
// 문구는 projects.js · themes.js에 적힌 내용을 짧게 옮긴 것입니다. (없는 내용은 새로 쓰지 않습니다)
// idx 는 projects.js 순서 번호입니다.

// 히어로 뒤에 흐르는 프로젝트 화면 벽
export const WALL = [
  "w_project_tal1", "w_project_wd", "w_project_as11", "w_project_p1", "w_project_tal10", "w_camomile_main",
  "w_project_wd2", "w_project_as7", "w_project_tal12", "w_project_p3", "w_project_ssg1", "w_project_read7",
  "w_project_tal13", "w_project_as5", "w_project_wd3", "w_project_with2", "w_project_tal11", "w_project_p4",
  "w_project_as", "w_project_read8", "w_project_tal2", "w_camomile_screenshot1", "w_project_wd1", "w_project_ssg2",
  "w_project_tal9", "w_project_as8", "w_project_with3", "w_project_p2", "w_project_tal4", "w_project_wd4",
].map((f) => `/story/${f}.webp`);

// 노트북 화면이 바뀌는 대표 프로젝트 장면
export const CHAPTERS = {
  // 실무 프로젝트: 실제 화면 대신 가상의 이름과 데이터로 새로 그린 장면을 씁니다. (components/scenes, 장면 안에 "재구성한 화면" 표시)
  stay: {
    idx: 8,
    work: true,
    name: "한옥 예약",
    title: ["예약 신청부터", "입금 확인, 확정까지", "이어지는 예약 사이트"],
    steps: [
      { title: "실시간 예약", text: "날짜와 객실을 고르면 숙박일별 요금을 보여줍니다." },
      { title: "관리자 예약 처리", text: "승인, 거절, 예약 수정, 전화 예약을 처리합니다." },
      { title: "중복 예약 막기", text: "동시에 신청해도 같은 방은 한 건만 저장됩니다." },
    ],
  },
  order: {
    idx: 9,
    work: true,
    name: "가맹점 발주",
    title: ["가맹점 주문부터", "본사 승인, 배송까지", "이어지는 발주 시스템"],
    steps: [
      { title: "챗봇 주문", text: "문장으로 쓰면 품목과 수량을 찾아 확인 카드로 보여줍니다." },
      { title: "본사 주문 관리", text: "들어온 주문을 승인하고 배송 기사를 배정합니다." },
      { title: "기사용 화면", text: "기사는 휴대폰으로 알림을 받고 배송을 처리합니다." },
    ],
  },
  talaria: {
    idx: 7,
    name: "Talaria",
    // 노트북에 처음 보이는 서비스 메인 화면. (예전에는 짧은 영상이었으나, 얼굴 노출·재생 부담·화면 겹침 문제로 이미지로 교체.
    //  전체 시연 영상은 상세 창에 있습니다)
    cover: { img: "/story/project_tal1.webp", title: "메인 화면" },
    title: ["자막·매너 체크·문서가", "한 화면에 모이는", "화상회의 UI"],
    steps: [
      { img: "/story/project_tal5.webp", title: "실시간 회의 화면", text: "상대가 말하면 번역된 말이 자막으로 뜹니다." },
      { img: "/story/project_tal3.webp", title: "회의 목록", text: "회의에 들어가기 전, 회의 자료를 미리 올릴 수 있습니다." },
      { img: "/story/project_tal6.webp", title: "회의 요약", text: "회의가 끝나면 정리된 요약을 한 화면에서 봅니다." },
    ],
  },
};

// 대표 프로젝트: 실무 → 교육과정 순서로 나오고, 번호는 묶음마다 따로 매깁니다.
export const WORKS = 2;
export const FEATURED = 2;
const two = (n) => String(n).padStart(2, "0");
export const kicker = (no, work) => `${work ? "실무" : "교육과정"} 프로젝트 ${two(no)} / ${two(work ? WORKS : FEATURED)}`;

// 웹 ▮ 앱 장면 (YOLO)
export const WEBAPP = {
  idx: 5,
  label: "YOLOv11 실시간 흉기 소지자 알림",
  title: "감지 즉시, 웹과 앱으로",
  web: { img: "/story/project_as11.webp", alt: "관리자 웹 CCTV 흉기 감지 알림 화면", title: "관리자 웹", text: "흉기가 감지되면 CCTV 화면 위에 감지 사진과 함께 알림 창이 바로 뜹니다." },
  app: [
    { img: "/story/project_as_app_popup.webp", alt: "모바일 앱 실시간 알림 창", title: "모바일 앱", text: "휴대폰으로 푸시 알림이 가고, 감지 사진·위치·시각이 담긴 알림 창이 뜹니다." },
    { img: "/story/project_as_app_alerts.webp", alt: "모바일 앱 알림 목록", title: "모바일 앱", text: "감지 알림을 사진·주소·시간과 함께 목록으로 보고, 읽지 않은 알림은 따로 표시합니다." },
  ],
};

// 그 밖의 프로젝트 (최신순). short: 접힌 띠에 보이는 짧은 이름
export const MORE = [
  { idx: 6, img: "/story/project_p1.webp", short: "P들의 여행" },
  { idx: 4, img: "/story/project_wd.webp", short: "웨딩플랜" },
  { idx: 3, img: "/story/project_read.webp", short: "ReadFit" },
  { idx: 2, img: "/story/project_with2.webp", short: "여행 동행자" },
  { idx: 1, img: "/story/project_ssg1.webp", short: "AI 신호등" },
  { idx: 0, img: "/story/camomile_main.webp", short: "카모마일" },
];

// 상세 창의 이전/다음 순서 (화면에 나오는 순서)
export const ORDER = [8, 9, 7, 5, 6, 4, 3, 2, 1, 0];

// "2022 실전프로젝트 왕중왕전 대상 · 최우수상" → "대상"처럼 짧게
export const shortAward = (a) => (a ? [...new Set(a.match(/대상|최우수상|우수상/g))][0] ?? a : null);
