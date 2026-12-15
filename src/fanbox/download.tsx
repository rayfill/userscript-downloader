import { getPostId, getPostInfo } from './collector.js';
import { constructArticle, constructFile, constructImage, parse, toZip } from './action.js';
import { postArticleBodyType, postFileBodyType, postImageBodyType } from './types.js';
import { type Handle, on } from 'remix/component';
import { saveAs } from 'file-saver';

export async function handleDownload(abortSignal: AbortSignal) {
  const postId = getPostId(window.location.href);
  if (postId === null) {
    throw new Error('postId not found');
  }

  const postInfo = getPostInfo(postId);
  const parsed = parse(postInfo);

  const f = async () => {
    switch (parsed.type) {
      case 'article': {
        const article = parsed.body;
        return constructArticle(await postArticleBodyType.parseAsync(article), abortSignal);
      }
      case 'file': {
        const file = parsed.body;
        return constructFile(await postFileBodyType.parseAsync(file), abortSignal);
      }
      case 'image': {
        const image = parsed.body;
        return constructImage(await postImageBodyType.parseAsync(image), abortSignal);
      }
    }
  };
  const creatorId = parsed.creatorId;
  const articleId = parsed.id;
  const username = parsed.user.name;
  const userId = parsed.user.userId;
  const title = parsed.title;
  const updateTimestamp = parsed.updated.getTime();

  const url = `https://${creatorId}.fanbox.cc/posts/${articleId}`;
  const zipFilename = `${userId}_${articleId}_${updateTimestamp}_${username}_${title}.zip`;
  const data = await f();
  if (abortSignal.aborted) {
    throw new Error('user cancel');
  }
  const zip = await toZip(data, url);

  return {
    data: zip,
    filename: zipFilename
  } as const;
}


export function Download(handle: Handle<{}>) {

  let downloading = false;
  let abort: AbortController | undefined = undefined;
  async function onClick() {
    downloading = !downloading;
    handle.update();
    if (abort !== undefined) {
      abort.abort();
      abort = undefined;
      return;
    }

    abort = new AbortController();
    const abortSignal = abort.signal;


    try {
      const result = await handleDownload(abortSignal);
      saveAs(result.data, result.filename);
    } catch (e) {
      alert(`process aborted: ${e}`);
    }
    abort = undefined;
    downloading = false;
    handle.update();
  }

  return () => {
    let title = downloading ? 'downloading...' : 'download';
    return <button mix={on('click', onClick)}
      className='border border-black border-solid rounded-lg font-black bg-gray'>{title}</button>;
  };
}
