import { renderToString } from 'react-dom/server';
import App from './App';

/**
 * 仅用于构建时预渲染（scripts/prerender.mjs）。
 * 不引入 CSS 或字体，避免 Node 环境处理浏览器资源。
 */
export function render(initialYear?: number): string {
  return renderToString(<App initialYear={initialYear} />);
}
