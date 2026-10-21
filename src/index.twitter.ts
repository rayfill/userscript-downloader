import { hookXMLHttpRequest, addHook, type HookHandlerType, type LoadArgsType, toJson, removeHook } from './lib/hooks.js';
import { wildcardMatch } from './lib/wildcard.js';
import { drawInfoArea, type HandleType } from './lib/ui.js';
import { openDirectory } from './lib/save-on-directory.js';
import { ensureExecuteAfterDOMContentLoaded } from './lib/ensure-execute-after-dcl.js';
import { loadCss } from './lib/css-loader.js';

async function savefile(dir: FileSystemDirectoryHandle, filename: string, data: string): Promise<void> {
  const fileHandle = await dir.getFileHandle(filename, { create: true });
  const stream = await fileHandle.createWritable();
  try {
    await stream.write(data);
    console.log(`savefile: ${filename}`);
  } catch (e) {
    console.error(`safe failed: ${filename}`);
    throw e;
  } finally {
    await stream.close();
  }
}

const hooksHomeTimelineUrl = 'https://x.com/i/api/graphql/*/HomeTimeline';
const tweetDetailUrl = 'https://x.com/i/api/graphql/*/TweetDetail\\?*';
const bookmarksUrl = 'https://x.com/i/api/graphql/*/Bookmarks\\?*';

async function main() {
  try {
    ensureExecuteAfterDOMContentLoaded(() => loadCss(window));
    let active = false;
    const hook: HookHandlerType<FileSystemDirectoryHandle | null> = {
      context: null,
      async load(type, data, url, _contentType) {
        if (type === 'document' || this.context === null) {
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

    const handleSaveJson: HandleType = ['save graphs', async (handle, updateName): Promise<void> => {
      try {
        if (active) {
          removeHook(hook);
          updateName('save graphs');
          handle.update();
          return;
        }
        updateName('graphs saving');
        handle.update();

        const dir = await openDirectory('readwrite');
        if (dir === null) {
          alert('directory not selected');
          return;
        }
        hook.context = dir;

        let state = await dir.queryPermission({ mode: 'readwrite' });
        if (state === 'prompt') {
          state = await dir.requestPermission({ mode: 'readwrite' });
          if (state !== 'granted') {
            alert('permission denied');
            return;
          }
        }

        addHook(hook);
      } catch (e) {
        console.error(e);
      }
    }];
    hookXMLHttpRequest();

    console.log('drawInfoArea', drawInfoArea);
    drawInfoArea(handleSaveJson);
  } catch (e) {
    console.error(e);
  }
}

console.log('twitter.index.js');
main();
