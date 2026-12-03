import { type Handle, on } from 'remix/component';
import { getLoadedBookmarkArticlesIterator, deleteArticle, setSave, isSaved } from './articles.js';
import { savefile } from '@/lib/save-file.js';
import { openDirectory } from '@/lib/save-on-directory.js';
import { archiveTweet } from '@/twitter/download.js';
import { getTweetCache } from '@/twitter/graph.js';
import { sanitize } from '@/lib/sanitizer.js';

export function SaveBookmarkTweet(handle: Handle<{}>) {
  let isSaving = false;

  const saveFunc = async () => {
    try {
      const dir = await openDirectory();
      if (dir === null) {
        alert('does not picked directory');
        return;
      }
      for await (const tweetData of getLoadedBookmarkArticlesIterator()) {
        if (isSaved(tweetData)) {
          continue;
        }

        const cachedData = getTweetCache(tweetData.tweetId);
        if (cachedData === undefined) {
          const confirmed = confirm(`tweet: ${tweetData.tweetId} not cached. continue?`);
          if (confirmed) {
            continue;
          }
          return;
        }
        const { blob, filename, url } = await archiveTweet(cachedData);
        const sanitized = sanitize(filename);
        console.log(`save: ${url} => ${sanitized}`);
        await savefile(dir, sanitized, blob);
        if (deleteArticle(tweetData)) {
          setSave(tweetData);
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  return () => {
    return (
      <button mix={on('click', () => {
        isSaving = !isSaving;

        handle.update();
        saveFunc().then(() => {
          isSaving = false;
          handle.update();
        });
      })} >{isSaving ? 'saving...' : 'save'}</button>
    );
  };
}
