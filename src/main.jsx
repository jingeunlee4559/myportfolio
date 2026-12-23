import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadFeatured, wantMobile } from './pages/Featured.jsx'

// 예전에는 새로고침마다 #해시를 지우고 맨 위로 보냈는데, 그러면 공유 링크(#project)와 뒤로가기가 깨져서 뺐습니다.

// .spot 요소 위에서 커서 위치를 CSS 변수로 넘겨 빛이 따라다니게 합니다.
window.addEventListener('pointermove', (e) => {
  const el = e.target.closest?.('.spot')
  if (!el) return
  const r = el.getBoundingClientRect()
  el.style.setProperty('--x', `${e.clientX - r.left}px`)
  el.style.setProperty('--y', `${e.clientY - r.top}px`)
}, { passive: true })

// 대표 프로젝트 화면은 화면 폭에 맞는 쪽만 내려받습니다. (pages/Featured.jsx)
// 화면을 그리기 전에 먼저 받아 두어, 장면들이 페이지 순서대로 만들어지게 합니다. (스크롤 연출 위치 계산 순서 유지)
loadFeatured(wantMobile()).then((first) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App first={first} />
    </StrictMode>,
  )
})
