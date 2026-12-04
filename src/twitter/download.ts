import { mutation } from '@/lib/mutation-observer.js';
import { articleExtractor, extractArticle as articleToTweetData } from './articles.js';
import { getTweetCache } from '@/twitter/graph.js';
import { StorageHelper } from '@/lib/storage.js';
import { z } from 'zod';
import { tweetResultType, tweetWithVisibilityTweetType } from './types/tweet.js';
import { createZipData } from '@/lib/zip.js';
import { download } from '@/lib/download.js';
import { ZipPassThrough } from 'fflate';
import { ZipDeflate, type Zip } from 'fflate/browser';
import { Buffer } from 'buffer';
import { saveAs } from 'file-saver';

const alreadySavedType = z.record(z.string(), z.literal([true]));

const alreadySaved = new StorageHelper(alreadySavedType, 'alreadySaved', localStorage, 60 * 1000);

function urlToExtension(url: string): string | undefined {
  const u = new URL(url);
  if (u.pathname.endsWith('.jpg')) {
    return 'jpg';
  } else if (u.pathname.endsWith('.png')) {
    return 'png';
  }
  return undefined;
}

export async function archiveTweet(tweetInfo: z.infer<typeof tweetResultType> | z.infer<typeof tweetWithVisibilityTweetType>) {

  const tweetId = tweetInfo.rest_id;
  const userId = tweetInfo.core.user_results.result.rest_id;
  const screenName = tweetInfo.core.user_results.result.core.screen_name;
  const userName = tweetInfo.core.user_results.result.core.name;
  const zipFilename = `${userId}_${tweetId}_${userName}.zip`;
  const tweetUrl = `https://x.com/${screenName}/status/${tweetId}`;


  const entryCallback = async (zip: Zip) => {
    const urlText = tweetUrl;
    const urlEntry = new ZipDeflate('url.txt');
    zip.add(urlEntry);
    urlEntry.push(Buffer.from(urlText), true);

    const tweetMessage = tweetInfo.legacy.full_text;
    const tweetEntry = new ZipDeflate('message.txt');
    zip.add(tweetEntry);
    tweetEntry.push(Buffer.from(tweetMessage), true);

    if ('extended_entities' in tweetInfo.legacy && tweetInfo.legacy.extended_entities !== undefined) {
      const mediaInfo = tweetInfo.legacy.extended_entities.media.map((medium) => {
        if (medium.type === 'video' || medium.type === 'animated_gif') {
          return medium.video_info.variants.reduce((state, variant): { type: 'video', bitrate: number, url: string } => {
            if (!('bitrate' in state)) {
              throw new Error('logic error');
            }
            if (variant.content_type === 'video/mp4' && variant.bitrate >= state.bitrate) {
              return { type: 'video', ...variant } as const;
            }
            return state;
          }, {
            type: 'video',
            bitrate: 0,
            url: 'http://example.com'
          } as const);
        } else {
          const imageUrl = medium.media_url_https;
          return {
            type: 'photo',
            url: `${imageUrl}?name=orig`,
          } as const;
        }
      });

      await Promise.all(mediaInfo.map(async (mediumInfo, index) => {
        if (mediumInfo.type === 'photo') {
          const xhrResult = await download(mediumInfo.url);
          const filename = xhrResult.filename ?? `${index}.${urlToExtension(mediumInfo.url) ?? 'dat'}`;
          const entry = new ZipPassThrough(`media/${filename}`);
          zip.add(entry);
          entry.push(new Uint8Array(await xhrResult.data.arrayBuffer()), true);
        } else {
          const xhrResult = await download(mediumInfo.url);
          const filename = xhrResult.filename ?? `${index}.mp4`;
          const entry = new ZipPassThrough(`media/${filename}`);
          zip.add(entry);
          entry.push(new Uint8Array(await xhrResult.data.arrayBuffer()), true);
        }
      }));
    }
  };
  const zipChunks: Array<Blob> = [];
  for await (const chunk of createZipData(entryCallback)) {
    zipChunks.push(new Blob([chunk]));
  }

  return { blob: new Blob(zipChunks, { type: 'application/zip' }), filename: zipFilename, url: tweetUrl } as const;
}

import { extractArticle } from './articles.js';

export async function archiveArticle(article: HTMLElement) {
  if (article.tagName.toLowerCase() !== 'article') {
    throw new Error(`invalid tag element: ${article.tagName}. require ARTICLE`);
  }

  const data = extractArticle(article);
  const tweetId = data.tweetId;
  const cacheData = getTweetCache(tweetId);
  if (cacheData === undefined) {
    throw new Error(`tweetId: ${tweetId} not cached`);
  }

  const archiveData = await archiveTweet(cacheData);
  return archiveData;
}

export function registerDownloadButton() {

  function addButton(article: HTMLElement) {
    const button = document.createElement('button');
    button.className = 'h-2 bg-gray text-black rounded-lg border-1 border-black';
    button.onclick = async () => {
      const tweetData = articleToTweetData(article);
      const tweetInfo = getTweetCache(tweetData.tweetId);
      if (tweetInfo === undefined) {
        alert('tweet data not found');
        throw new Error('tweet data not found');
      }

      try {
        const { blob: zipData, filename: zipFilename } = await archiveTweet(tweetInfo);
        alreadySaved.value = {
          ...alreadySaved.value,
          [tweetData.tweetId]: true
        };
        saveAs(zipData, zipFilename);
      } catch (e) {
        console.error(e);
      }
    };
    article.dataset['saveButtonEnabled'] = 'true';
  }
  const registerHandler = async () => {
    const root = document.querySelector('#react-root');
    if (root === null) {
      throw new Error('#react-root not found');
    }
    for await (const article of mutation(root, {
      addNode: true,
    }, articleExtractor)) {
      
    }
  };
}
