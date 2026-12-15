import './style.css';
import { registerSW } from 'virtual:pwa-register';
import { docLuu } from './save';
import { manHinhChinh } from './ui/screens';

// Lưu toàn bộ file để chơi không cần mạng; bản mới tự cập nhật khi có mạng.
registerSW({ immediate: true });

const app = document.querySelector<HTMLDivElement>('#app')!;
manHinhChinh(app, docLuu());
