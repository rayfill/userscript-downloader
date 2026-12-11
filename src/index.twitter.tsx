import { hookXMLHttpRequest } from './lib/hooks.js';
import { drawInfoArea } from '@/component/ui.js';
import { waitForDOMContentLoaded } from '@/lib/wait-for-dom-content-loaded.js';
import { loadCss } from './lib/css-loader.js';
import { setupTweetCache } from '@/twitter/graph.js';
import { SaveBookmarkTweet } from '@/twitter/bookmark-save.js';
import { GraphSave } from '@/twitter/save-graph.js';
import { mutatedArticleCacheHandler } from './twitter/articles.js';
import { enableArticleDownload } from './twitter/article-download.js';

async function main() {
  try {
    setupTweetCache();
    mutatedArticleCacheHandler();
    waitForDOMContentLoaded().then((isCompleted) => {
      console.log(`DOMContentLoaded is Completed?: ${isCompleted}`);
      //loadCss(window);
      enableArticleDownload();
    });

    hookXMLHttpRequest();

    drawInfoArea(<GraphSave />, <SaveBookmarkTweet />);
  } catch (e) {
    console.error(e);
  }
}

console.log('index.twitter.js');
main();
