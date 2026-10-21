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
  tweetDisplayType: z.union([z.literal('Tweet'), z.literal('SelfThread')]),
  tweet_results: z.union([tweetResultsType, tweetWithVisibilityResultsType]),
});

export const contentTimelineTimlineItemType = z.object({
  __typename: z.literal('TimelineTimelineItem'),
  entryType: z.literal('TimelineTimelineItem'),
  itemContent: itemContentTweetType,
});

export const contentCursorType = z.object({
  __typename: z.literal('TimelineTimelineCursor'),
  //cursorType: z.literal(['Top', 'Bottom']).optional(),
  //stopOnEmptyResponse: z.boolean().optional(),
  // value: z.string().pipe(z.base64()).optional(),
});

export const contentModuleType = z.object({
  __typename: z.literal('TimelineTimelineModule')
});

export const entryType = z.object({
  content: z.union([contentTimelineTimlineItemType, contentCursorType, contentModuleType]),
  entryId: z.string(),
  sortIndex: z.string(),
});

export const timelineAddEntriesType = z.object({
  entries: z.array(entryType),
  type: z.literal('TimelineAddEntries'),
});

export const alertType = z.object({
  alertType: z.union([z.literal('NewTweets')]),
});

export const clearCacheType = z.object({
  type: z.literal('TimelineClearCache')
});

export const timelineTerminateTimelineType = z.object({
  type: z.literal('TimelineTerminateTimeline'),
  direction: z.union([z.literal('Top'), z.literal('Bottom')])
});

export const itemType = z.object({
  itemContent: itemContentTweetType
});

export const moduleItemType = z.object({
  entryId: z.string(),
  item: itemType,
});

export const timelineAddToModuleType = z.object({
  type: z.literal('TimelineAddToModule'),
  moduleItems: z.array(moduleItemType),
});

export const instructionType = z.union([
  timelineAddEntriesType,
  alertType,
  clearCacheType,
  timelineTerminateTimelineType,
  timelineAddToModuleType,
]);

export const tweetDetailType = z.object({
  data: z.object({
    threaded_conversation_with_injections_v2: z.object({
      instructions: z.array(instructionType)
    })
  })
});
