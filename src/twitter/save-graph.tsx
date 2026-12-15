import { addHook, removeHook, toJson, type HookHandlerType, type LoadArgsType } from '@/lib/hooks.js';
import { savefile } from '@/lib/save-file.js';
import { wildcardMatch } from '@/lib/wildcard.js';
import { type Handle, on } from 'remix/component';
import { openDirectory } from '@/lib/save-on-directory.js';
import { bookmarksUrl, hooksHomeTimelineUrl, tweetDetailUrl } from './url.js';

export const hook: HookHandlerType<FileSystemDirectoryHandle | null> = {
  context: null,
  async load(type, data, method, url, _contentType) {
    if (method.toLowerCase() !== 'get' || type === 'document' || this.context === null) {
      return;
    }
    try {
      if (wildcardMatch(hooksHomeTimelineUrl, url)) {
        const filename = `homeTimeline.${Date.now()}.json`;
        await savefile(this.context, filename,
          JSON.stringify(await toJson([type, data] as unknown as LoadArgsType)));
      } else if (wildcardMatch(tweetDetailUrl, url)) {
        const filename = `tweetDetail.${Date.now()}.json`;
        await savefile(this.context, filename,
          JSON.stringify(await toJson([type, data] as unknown as LoadArgsType)));
      } else if (wildcardMatch(bookmarksUrl, url)) {
        const filename = `bookmarks.${Date.now()}.json`;
        await savefile(this.context, filename,
          JSON.stringify(await toJson([type, data] as unknown as LoadArgsType)));
      }
    } catch (e) {
      console.error(e);
    }
  }
};

export function GraphSave(handle: Handle<{}>) {
  let playing = false;
  async function toggle() {
    playing = !playing;

    if (playing) {
      const dir = await openDirectory('readwrite');
      if (dir === null) {
        alert('directory not selected');
        return;
      }
      hook.context = dir;
      addHook(hook);
    } else {
      removeHook(hook);
    }
    handle.update();
  }
  return () => {
    const label = playing ? 'graphql saving' : 'graphql save';
    return <button
      className='border-white border-1 rounded-lg p-1 m-1'
      mix={on('click', toggle)}>
      <div className='w-full text-white text-center'>{label}</div>
    </button>
  }
}
