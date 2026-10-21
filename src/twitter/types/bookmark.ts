import { z } from 'zod';
import { tweetResultType, tweetWithVisibilityResultType } from './tweet.js';

export const tweetResultsType = z.object({
  result: tweetResultType,
});

export const tweetWithVisibilityResultsType = z.object({
  result: tweetWithVisibilityResultType,
});

export const itemContentTweetType = z.object({
  __typename: z.literal('TimelineTweet'),
  itemType: z.literal('TimelineTweet'),
  tweetDisplayType: z.literal('Tweet'),
  tweet_results: z.union([tweetResultsType, tweetWithVisibilityResultsType]),
});

export const contentTimelineTimlineItemType = z.object({
  __typename: z.literal('TimelineTimelineItem'),
  entryType: z.literal('TimelineTimelineItem'),
  itemContent: z.union([itemContentTweetType]),
});

export const contentCursorType = z.object({
  __typename: z.literal('TimelineTimelineCursor'),
  //cursorType: z.literal(['Top', 'Bottom']).optional(),
  //stopOnEmptyResponse: z.boolean().optional(),
  // value: z.string().pipe(z.base64()).optional(),
});

export const entryType = z.object({
  content: z.union([contentTimelineTimlineItemType, contentCursorType]),
  entryId: z.string(),
  sortIndex: z.string(),
});

export const timelineAddEntriesType = z.object({
  entries: z.array(entryType),
  type: z.literal('TimelineAddEntries'),
});

export const timelineTimelineItemType = z.object({
  type: z.literal(''),
});

export const instructionType = z.union([timelineAddEntriesType]);

export const bookmarkV2Type = z.object({
  data: z.object({
    bookmark_timeline_v2: z.object({
      timeline: z.object({
        instructions: z.array(instructionType)
      })
    })
  })
});
