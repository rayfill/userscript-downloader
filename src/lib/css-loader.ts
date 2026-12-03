import css from '@/styles.css';
import { waitForDOMContentLoaded } from './wait-for-dom-content-loaded.js';

export function loadCss(win: Window) {
  console.log('loadCss');
  function addCss() {
    console.log('addCss');
    const style = win.document.createElement('style');
    style.innerHTML = css;
    style.id = 'load-css';
    win.document.head.appendChild(style);
  }

  waitForDOMContentLoaded().then(() => {
    addCss();
  });
}
