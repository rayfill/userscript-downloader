import { createRoot, type RemixNode } from 'remix/component';

export function portal(container: HTMLElement, remixNode: RemixNode) {

  const root = createRoot(container);
  root.render(remixNode);
}
