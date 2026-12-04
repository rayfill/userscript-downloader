import { type Handle, on } from 'remix/component';
import { getLoadedBookmarkArticlesIterator, deleteArticle, setSave, isSaved } from './articles.js';
import { savefile } from '@/lib/save-file.js';
import { openDirectory } from '@/lib/save-on-directory.js';
import { archiveTweet } from '@/twitter/download.js';
import { getTweetCache } from '@/twitter/graph.js';
import { sanitize } from '@/lib/sanitizer.js';

export function SaveBookmarkTweet(handle: Handle<{}>) {
  let isSaving = false;

  let abortController = new AbortController();
  const saveFunc = async (doSaving: boolean) => {
    if (!doSaving) {
      console.log('cancel');
      abortController.abort();
      return;
    }
    try {
      const dir = await openDirectory();
      if (dir === null) {
        alert('does not picked directory');
        return;
      }
      for await (const tweetData of getLoadedBookmarkArticlesIterator()) {
        if (abortController.signal.aborted) {
          console.log('abort bookmark saving');
          abortController = new AbortController();
          break;
        }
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
      const message = e !== null && typeof e === 'object' && 'message' in e && typeof e.message === 'string' ? e.message : null;
      if (message !== null) {
        alert(message);
        console.error(message);
      } else {
        console.error(e);
      }
      throw e;
    }
  }

  return () => {
    return (
      <button
        className='border-white border-1 rounded-lg p-1 m-1'
        mix={on('click', () => {
        isSaving = !isSaving;

        handle.update();
        saveFunc(isSaving).then(() => {
          isSaving = false;
          handle.update();
        });
        })} >
        <div className='w-full text-white text-center'>{isSaving ? 'bookmarks saving...' : 'bookmarks save'}</div>
      </button>
    );
  };
}
