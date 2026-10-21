
export function ensureExecuteAfterDOMContentLoaded(func: () => void) {
  console.log('ensureExecuteAfterDOMContentLoaded', window.document.readyState);
  if (window.document.readyState === 'complete') {
    console.log('complete');
    requestIdleCallback(() => {
      console.log('complete handler');
      func();
    });
  } else {
    console.log('not complete');
    window.document.addEventListener('DOMContentLoaded', () => {
      console.log('not complete DOMContentLoaded');
      requestIdleCallback(() => {
        console.log('not complete handler');
        func();
      });
    });
  }
}
