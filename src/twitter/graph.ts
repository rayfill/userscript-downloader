import { addHook, type HookHandlerType } from '@/lib/hooks.js';
import { wildcardMatch } from '@/lib/wildcard.js';
import { bookmarkV2Type } from '@/twitter/types/bookmark.js';
import { homeTimelineType } from '@/twitter/types/homeTimeline.js';
import { tweetDetailType } from '@/twitter/types/tweetDetail.js';
import { tweetResultType, tweetWithVisibilityTweetType } from '@/twitter/types/tweet.js';
import { z } from 'zod';

const hooksHomeTimelineUrl = 'https://x.com/i/api/graphql/*/HomeTimeline';
const tweetDetailUrl = 'https://x.com/i/api/graphql/*/TweetDetail\\?*';
const bookmarksUrl = 'https://x.com/i/api/graphql/*/Bookmarks\\?*';

const cache = new Map<string, z.infer<typeof tweetResultType> | z.infer<typeof tweetWithVisibilityTweetType>>();
export function getTweetCache(tweetId: string): z.infer<typeof tweetResultType> | z.infer<typeof tweetWithVisibilityTweetType> | undefined {
  const result = cache.get(tweetId);
  return result;
}

async function toJson(source: string | object | ArrayBuffer | Blob): Promise<object> {

  if (typeof source === 'string') {
    return JSON.parse(source);
  }
  if (source instanceof ArrayBuffer) {
    return await toJson(Buffer.from(source).toString());
  }
  if (source instanceof Blob) {
    return await toJson(await source.arrayBuffer());
  }

  return source;
}

const hook: HookHandlerType<FileSystemDirectoryHandle | null> = {
  context: null,
  async load(type, data, url, _contentType) {
    if (type === 'document' || data instanceof Document) {
      return;
    }

    try {
      if (wildcardMatch(hooksHomeTimelineUrl, url)) {
        const parsed = homeTimelineType.parse(await toJson(data));
        const tweetResults = parsed.data.home.home_timeline_urt.instructions.map((inst) => {
          if ('entries' in inst) {
            return inst.entries.map((entry) => {
              return entry.content
            }).filter((content) => {
              return content.__typename === 'TimelineTimelineItem';
            }).map((content) => {
              return content.itemContent.tweet_results.result;
            }).filter((result) => {
              return result.__typename === 'Tweet';
            });
          } else {
            return [];
          }
        }).flat();
        tweetResults.forEach((tweetResult) => {
          const id = tweetResult.rest_id;
          cache.set(id, tweetResult);
        });

      } else if (wildcardMatch(tweetDetailUrl, url)) {
        const parsed = tweetDetailType.parse(await toJson(data));
        const tweetResults = parsed.data.threaded_conversation_with_injections_v2.instructions.map((inst) => {
          if ('type' in inst) {
            if (inst.type === 'TimelineAddEntries') {
              const result = inst.entries.map((entry) => {
                if (entry.content.__typename === 'TimelineTimelineItem') {
                  const result = entry.content.itemContent.tweet_results.result;
                  return result;
                }
                return null;
              });
              return result;
            } else if (inst.type === 'TimelineAddToModule') {
              return inst.moduleItems.map((moduleItem) => {
                return moduleItem.item.itemContent.tweet_results.result;
              });
            }
            return [];
          }
          return [];
        }).flat()
          .filter(result => result != null)
          .filter((result) => result.__typename === 'Tweet');

        tweetResults.forEach((tweetResult) => {
          const id = tweetResult.rest_id;
          cache.set(id, tweetResult);
        });

      } else if (wildcardMatch(bookmarksUrl, url)) {
        const parsed = bookmarkV2Type.parse(await toJson(data));
        const tweetResults = parsed.data.bookmark_timeline_v2.timeline.instructions.map((inst) => {
          return inst.entries.map((entry) => {

            console.log(JSON.stringify(entry.content));
            if (entry.content.__typename === 'TimelineTimelineItem') {
              return entry.content.itemContent.tweet_results.result;
            } else {
              return null
            };
          }).filter((tweet) => tweet !== null);
        }).flat().filter((result) => result.__typename === 'Tweet' || result.__typename === 'TweetWithVisibilityResults');

        tweetResults.forEach((result) => {
          const tweet = result.__typename === 'Tweet' ? result : result.tweet;
          const id = tweet.rest_id;
          cache.set(id, tweet);
        });

      }
    } catch (e) {
      if (typeof e === 'object' && e !== null && 'message' in e && typeof e.message === 'string') {
        console.error(e.message);
      } else {
        console.error(e);
      }
    }
  }
}

export function setupTweetCache() {
  addHook(hook);
}


