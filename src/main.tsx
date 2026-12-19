import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import App from './App';
import './styles/global.css';

const container = document.getElementById('root');
if (!container) {
  throw new Error('找不到根元素 #root');
}

// 生产构建时页面已经预渲染，root 上会带有构建年份；开发环境下没有该属性。
const parsedBuildYear = Number(container.dataset.buildYear);
const initialYear =
  Number.isInteger(parsedBuildYear) && parsedBuildYear > 2000 ? parsedBuildYear : undefined;

const app = (
  <StrictMode>
    <App initialYear={initialYear} />
  </StrictMode>
);

if (container.hasChildNodes()) {
  // 已有预渲染内容：接管静态 HTML，而不是重新创建整棵 DOM
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
