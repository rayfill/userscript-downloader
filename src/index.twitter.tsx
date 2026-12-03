import { hookXMLHttpRequest } from './lib/hooks.js';
import { drawInfoArea } from './lib/ui.js';
import { waitForDOMContentLoaded } from '@/lib/wait-for-dom-content-loaded.js';
import { loadCss } from './lib/css-loader.js';
import { setupTweetCache } from '@/twitter/graph.js';
import { SaveBookmarkTweet } from '@/twitter/bookmark-save.js';
import { GraphSave } from '@/twitter/save-graph.js';
import { mutatedArticleCacheHandler } from './twitter/articles.js';

async function main() {
  try {
    setupTweetCache();
    waitForDOMContentLoaded().then((isCompleted) => {
      console.log(`DOMContentLoaded is Completed?: ${isCompleted}`);
      mutatedArticleCacheHandler();
      loadCss(window);
    });

    hookXMLHttpRequest();

    drawInfoArea(<GraphSave />, <SaveBookmarkTweet />);
  } catch (e) {
    console.error(e);
  }
}

console.log('index.twitter.js');
main();
