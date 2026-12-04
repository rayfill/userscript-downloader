import { mutation } from '@/lib/mutation-observer.js';



export function articleExtractor(node: Node): Array<HTMLElement> {
  const result: Array<HTMLElement> = [];
  if (node instanceof HTMLElement) {
    if (node.tagName.toLowerCase() === 'article') {
      result.push(node);
    }
    const articles = Array.from(node.querySelectorAll('article[data-testid="tweet"]')) as Array<HTMLElement>;
    result.push(...articles);
  }

  return result;
}

export function extractPathFromArticle(article: HTMLElement): string {
  const anchor = article.querySelector('a[href]:has(time)') as HTMLAnchorElement | null;
  if (anchor === null) {
    throw new Error('article link not found');
  }
  const url = anchor.href;
  return url;
}

export function extractBookmarkButtonFromArticle(article: HTMLElement): () => (HTMLButtonElement | null) {
  return () => {
    const button = article.querySelector('button[data-testid="removeBookmark"], button[data-testid="bookmark"]') as HTMLButtonElement | null;

    return button;
  };
}

const pathPattern = /^https:\/\/x.com\/[^/]+\/status\/(?<tweetId>[0-9]+)$/;
export function pathToTweetId(path: string) {
  const matches = pathPattern.exec(path);
  if (matches === null) {
    throw new Error(`invalid path pattern: '${path}'`);
  }

  const tweetId = matches.groups!.tweetId!;
  return tweetId;
}

export function extractArticle(article: HTMLElement): TweetData {
  const path = extractPathFromArticle(article);
  const tweetId = pathToTweetId(path);
  const tweetData = tweetMap.get(tweetId);
  if (tweetData === undefined) {
    throw new Error(`tweetId: ${tweetId} not found`);
  }
  return tweetData;
}

interface TweetData {
  article: HTMLElement;
  bookmarkButton: () => (HTMLButtonElement | null);
  tweetId: string;
}
const tweetMap = new Map<string, TweetData>();
const saved = new Set<string>();
export function setSave(data: TweetData) {
  saved.add(data.tweetId);
}

export function isSaved(data: TweetData): boolean {
  return saved.has(data.tweetId);
}

export function deleteArticle(data: TweetData): boolean {
  const button = data.bookmarkButton();
  if (button !== null && button.checkVisibility()) {
    button.click();
    return true;
  }
  return false;
}

export async function* getLoadedBookmarkArticlesIterator() {
  const alreadyDisplayed = getDisplayedArticles();
  const iterable = mutation(document.documentElement, {
    addNode: true,
    removeNode: false,
    target: false,
  }, articleExtractor);

  for (const article of alreadyDisplayed) {
    yield article;
  }

  for await (const article of iterable) {
    yield extractArticle(article);
  }
}



export function getDisplayedArticles() {
  return Array.from(document.querySelectorAll('article')).map((article) => {
    const extractedData = extractArticle(article);
    return {
      article: article,
      bookmarkButton: extractedData.bookmarkButton,
      tweetId: extractedData.tweetId
    } satisfies TweetData;
  });
}

export function isBookmarked(article: HTMLElement) {
  if (article.tagName.toLowerCase() !== 'article') {
    throw new Error('Bad element');
  }

  const info = extractArticle(article);
  const button = info.bookmarkButton();
  if (button === null) {
    return false;
  }
  return button.dataset.testid === 'removeBookmark';
}


function cacheArticle(article: HTMLElement) {
  const path = extractPathFromArticle(article);
  const tweetId = pathToTweetId(path);
  const bookmarkButton = extractBookmarkButtonFromArticle(article);

  tweetMap.set(tweetId, {
    article,
    bookmarkButton,
    tweetId,
  });
}

export async function mutatedArticleCacheHandler() {

  for await (const article of mutation(document.documentElement, {
    addNode: true,
    removeNode: false,
    target: false,
  }, articleExtractor)) {
    cacheArticle(article);
  }
}
