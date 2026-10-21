import css from '@/styles.css';

export function loadCss(win: Window) {
  console.log('loadCss');
  function addCss() {
    console.log('addCss');
    const style = win.document.createElement('style');
    style.innerHTML = css;
    style.id = 'load-css';
    win.document.head.appendChild(style);
  }

  function addDelayed() {
    console.log('addDelayed');
    setTimeout(() => {
      win.addEventListener('DOMContentLoaded', addCss, { once: true });
    }, 5000);
  }

  console.log('readyState', win.document.readyState);
  switch (win.document.readyState) {
    case 'complete':
      addCss();
      break;
    case 'loading':
    case 'interactive':
      addDelayed();
      break;
  }
}
