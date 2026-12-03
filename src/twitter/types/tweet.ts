import { z } from 'zod';

export const coreInfoType = z.object({
  created_at: z.string(),
  name: z.string(),
  screen_name: z.string(),
});

export const profileBioType = z.object({
  description: z.string(),
});
export const websiteType = z.object({
  url: z.string()
});
export const userResultType = z.object({
  __typename: z.literal('User'),
  action_counts: z.object({}),
  core: coreInfoType,
  id: z.string(),
  is_blue_verified: z.boolean(),
  possibly_sensitive: z.boolean(),
  profile_bio: profileBioType,
  rest_id: z.string(),
  website: websiteType,
});
export const userResultsType = z.object({
  result: userResultType
});
export const coreType = z.object({
  user_results: userResultsType
});

export const baseMediumType = z.object({
  display_url: z.string(),
  expanded_url: z.string().pipe(z.url()),
  ext_media_availability: z.object({
    status: z.literal('Available')
  }),
  id_str: z.string(),
  indices: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]),
  media_key: z.string(),
  media_url_https: z.string().pipe(z.url()),
  original_info: z.object({
    height: z.number().int().nonnegative(),
    width: z.number().int().nonnegative(),
  }),
  sizes: z.record(
    z.union([z.literal('large'), z.literal('medium'), z.literal('small'), z.literal('thumb')]),
    z.object({
      h: z.number().int(),
      w: z.number().int(),
      resize: z.union([z.literal('fit'), z.literal('crop')])
    })),
  url: z.string().pipe(z.url()),
});
export const photoMediumType = baseMediumType.extend({
});
export const videoMediumType = baseMediumType.extend({
  video_info: z.object({
    aspect_ratio: z.tuple([z.number().int().positive(), z.number().int().positive()]),
    duration_millis: z.number().int().nonnegative().optional(),
    variants: z.array(z.union([z.object({
      content_type: z.literal('application/x-mpegURL'),
      url: z.string().pipe(z.url()),
    }), z.object({
      content_type: z.literal('video/mp4'),
      bitrate: z.number().int().nonnegative(),
      url: z.string().pipe(z.url()),
    })])),
  })
});

export const urlEntitiesType = z.object({
  urls: z.array(z.object({
    display_url: z.string(),
    expanded_url: z.string().pipe(z.url()),
    indices: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]),
    url: z.string().pipe(z.url()),
  }))
});

export const entitiesType = z.object({
  media: z.union([z.array(videoMediumType), z.array(photoMediumType)])
});

export const extendedPhotoMediumType = photoMediumType.extend({
  type: z.literal('photo'),
});
export const extendedAnimatedGifMediumType = videoMediumType.extend({
  type: z.literal('animated_gif'),
});
export const extendedVideoMediumType = videoMediumType.extend({
  type: z.literal('video'),
});

export const extendedMediumType = z.union([
  extendedPhotoMediumType,
  extendedAnimatedGifMediumType,
  extendedVideoMediumType
]);

export const extendedEntitiesType = z.object({
  media: z.array(extendedMediumType)
});

export const emptyObjectType = z.object({});

export const legacyType = z.object({
  bookmark_count: z.number().pipe(z.int().nonnegative()),
  bookmarked: z.boolean(),
  conversation_id_str: z.string(),
  created_at: z.string(),
  display_text_range: z.tuple([z.number().pipe(z.int().nonnegative()), z.number().pipe(z.int().nonnegative())]),
  entities: z.union([entitiesType, urlEntitiesType, emptyObjectType]),
  extended_entities: extendedEntitiesType.optional(),
  favorite_count: z.number().pipe(z.int().nonnegative()),
  full_text: z.string(),
  id_str: z.string(),
  possibly_sensitive: z.boolean().optional(),
  possibly_sensitive_editable: z.boolean().optional(),
  quote_count: z.number().pipe(z.int().nonnegative()),
  reply_count: z.number().pipe(z.int().nonnegative()),
  retweet_count: z.number().pipe(z.int().nonnegative()),
  retweeted: z.boolean(),
  user_id_str: z.string(),
});

export const tweetResultType = z.object({
  __typename: z.union([z.literal('Tweet')]),
  core: coreType,
  legacy: legacyType,
  rest_id: z.string(),
  source: z.string().optional(), // user agent
  views: z.object({
    count: z.coerce.number().pipe(z.int().positive()).optional(),
    state: z.string(),
  }),
});

export const tweetWithVisibilityTweetType = z.object({
  core: coreType,
  rest_id: z.string(),
  source: z.string().optional(), // user agent
  legacy: legacyType,
  views: z.object({
    count: z.coerce.number().pipe(z.int().positive()),
    state: z.string(),
  }),
});

export const tweetWithVisibilityResultType = z.object({
  __typename: z.literal('TweetWithVisibilityResults'),
  tweet: tweetWithVisibilityTweetType
});
