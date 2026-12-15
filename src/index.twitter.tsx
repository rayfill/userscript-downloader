import { hookXMLHttpRequest } from './lib/hooks.js';
import { drawInfoArea } from '@/component/ui.js';
import { waitForDOMContentLoaded } from '@/lib/wait-for-dom-content-loaded.js';
import { setupTweetCache } from '@/twitter/graph.js';
import { SaveBookmarkTweet } from '@/twitter/bookmark-save.js';
import { GraphSave } from '@/twitter/save-graph.js';
import { mutatedArticleCacheHandler } from './twitter/articles.js';
import { enableArticleDownload } from './twitter/article-download.js';
import { UrlChange } from './component/url-change.js';
import { isLocalMode } from '@/lib/is-local-mode.js';

async function main() {
  try {
    setupTweetCache();
    mutatedArticleCacheHandler();
    waitForDOMContentLoaded().then((_isCompleted) => {
      enableArticleDownload();
    });

    hookXMLHttpRequest();

    drawInfoArea(
      <>{isLocalMode() ? < GraphSave /> : null}</>,
      <UrlChange matcher={/^https:\/\/x\.com\/i\/history$/} >
        <SaveBookmarkTweet />
      </UrlChange>
    );
  } catch (e) {
    console.error(e);
  }
}

console.log('index.twitter.js');
main();
