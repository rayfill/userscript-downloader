import { timeout } from '@/lib/timeout.js';

export async function waitForDOMContentLoaded(timedout: number = 5000): Promise<boolean> {
  if (window.document.readyState === 'complete') {
    return true;
  }

  const isCompleted = await Promise.race([
    timeout(timedout).then(() => false),
    new Promise<boolean>((resolve) => {
    window.document.addEventListener('DOMContentLoaded', () => {
      resolve(true);
    });
    })]);

  return isCompleted;
}

export function ensureExecuteAfterDOMContentLoaded(func: () => void) {
  console.log('ensureExecuteAfterDOMContentLoaded', window.document.readyState);
  if (window.document.readyState === 'complete') {
    console.log('complete');
    func();
  } else {
    console.log('not complete');
    window.document.addEventListener('DOMContentLoaded', () => {
      console.log('not complete DOMContentLoaded');
      requestIdleCallback(() => {
        console.log('not complete handler');
        func();
      }, {
        timeout: 5000
      });
    });
  }
}
