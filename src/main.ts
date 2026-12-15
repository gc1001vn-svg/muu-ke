import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { TEN_GAME, PHIEN_BAN } from './thong-tin';

// Lưu toàn bộ file để chơi không cần mạng; bản mới tự cập nhật khi có mạng.
registerSW({ immediate: true });

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div class="tieu-de">
    <h1>${TEN_GAME}</h1>
    <p>Chiến thuật theo lượt · chơi không cần mạng</p>
  </div>
  <div class="vung-nut">
    <button class="nut" disabled>Ván mới (sắp có)</button>
    <div class="chan">Phiên bản ${PHIEN_BAN}</div>
  </div>
`;
