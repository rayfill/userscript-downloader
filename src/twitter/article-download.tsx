import { DownloadIcon } from '@/component/download-icon.js';
import { portal } from '@/component/portal.js';
import { on, type Handle } from 'remix/component';
import { extractArticle  } from '@/twitter/articles.js';
import { getTweetCache } from './graph.js';
import { archiveTweet } from './download.js';
import { saveAs } from 'file-saver';

const iconsAreaSelector = 'div[role="group"]';

interface Props {
  onClick: () => void;
}
function Download(handle: Handle<Props>) {

  return () => {
    return <DownloadIcon onClick={() => handle.props.onClick()} />;
  }
}
import { getLoadedArticlesIterator } from '@/twitter/articles.js';
export async function enableArticleDownload() {

  for await (const article of getLoadedArticlesIterator()) {
    addDownloadIcon(article.article);
  }
}

export function addDownloadIcon(article: HTMLElement) {
  if (article.tagName.toLowerCase() !== 'article') {
    throw new Error('element is not article');
  }

  const iconsArea = Array.from(article.querySelectorAll(iconsAreaSelector));
  if (iconsArea.length !== 1) {
    throw new Error(`"${iconsAreaSelector}" not identified`);
  }

  const icons = iconsArea[0]!;
  if (icons.querySelector('div[data-testid="download-mounter"]') !== null) {
    // download button already exists
    return;
  }
  const mounter = document.createElement('div');
  mounter.dataset.testid = 'download-mounter';
  icons.append(mounter);
  const { tweetId } = extractArticle(article);
  const download = async () => {
    const cached = getTweetCache(tweetId);
    if (cached === undefined) {
      alert(`tweet cache not found: ${tweetId}`);
      return;
    }

    const { blob, filename } = await archiveTweet(cached);
    saveAs(blob, filename);
  };
  portal(mounter, <Download onClick={download}  />);
}
