import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { bookmarkV2Type } from '@/twitter/types/bookmark.js';
import { homeTimelineType } from '@/twitter/types/homeTimeline.js';
import { tweetDetailType } from '@/twitter/types/tweetDetail.js';

async function checkBookmark(filepath: string) {
  const content = await readFile(filepath, 'utf8');
  const data = JSON.parse(content) as unknown;

  const parseResult = await bookmarkV2Type.safeParseAsync(data);
  if (!parseResult.success) {
    const errors = parseResult.error.issues.map((issue) => {
      const err = [issue.message, issue.path.join('.')] as const;
      return err;
    });
    for (const err of errors) {
      console.error('===');
      console.error(err[0]);
      console.error(err[1]);
    }
    throw new Error();
  }
}

async function checkHomeTimeline(filepath: string) {
  const content = await readFile(filepath, 'utf8');
  const data = JSON.parse(content) as unknown;

  const parseResult = await homeTimelineType.safeParseAsync(data);
  if (!parseResult.success) {
    const errors = parseResult.error.issues.map((issue) => {
      const err = [issue.message, issue.path.join('.')] as const;
      return err;
    });
    for (const err of errors) {
      console.error('===');
      console.error(err[0]);
      console.error(err[1]);
    }
    throw new Error();
  }
}

async function checkTweetDetail(filepath: string) {
  const content = await readFile(filepath, 'utf8');
  const data = JSON.parse(content) as unknown;

  const parseResult = await tweetDetailType.safeParseAsync(data);
  if (!parseResult.success) {
    const errors = parseResult.error.issues.map((issue) => {
      const err = [issue.message, issue.path.join('.')] as const;
      return err;
    });
    for (const err of errors) {
      console.error('===');
      console.error(err[0]);
      console.error(err[1]);
    }
    throw new Error();
  }
}

async function main() {
  try {
    const dir = './sample-data/twitter/';
    const entries = await readdir(dir);

    // bookmark
    for (const entry of entries.filter(entry => entry.startsWith('bookmarks.') && entry.endsWith('.json'))) {
      const fullpath = resolve(join(dir, entry));
      console.log(fullpath);
      await checkBookmark(fullpath);
    }

    // hometimeline
    for (const entry of entries.filter(entry => entry.startsWith('homeTimeline.') && entry.endsWith('.json'))) {
      const fullpath = resolve(join(dir, entry));
      console.log(fullpath);
      await checkHomeTimeline(fullpath);
    }

    // tweet detail
    for (const entry of entries.filter(entry => entry.startsWith('tweetDetail.') && entry.endsWith('.json'))) {
      const fullpath = resolve(join(dir, entry));
      console.log(fullpath);
      await checkTweetDetail(fullpath);
    }

  } catch (e) {
    if (e !== null && typeof e === 'object' && 'message' in e && typeof e.message === 'string') {
      console.log('here');
      console.error(e.message);
    }
    console.error(e);
  }
  console.log('finish');
}

main();
