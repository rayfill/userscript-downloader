import { createRoot, type RemixNode } from 'remix/component';
import css from '@/styles.css';

export function portal(container: HTMLElement, remixNode: RemixNode) {
  const shadow = container.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  const mounter = document.createElement('div');

  shadow.appendChild(style);
  style.innerHTML = css;
  shadow.appendChild(mounter);
  const root = createRoot(mounter);
  root.render(remixNode);
}
