import { hookXMLHttpRequest, addHook, type HookHandlerType, removeHook, toJson, type LoadArgsType } from '@/lib/hooks.js';
import { startCollector, postInfoPattern } from '@/fanbox/collector.js';
import { drawInfoArea } from '@/component/ui.js';
import { openDirectory } from '@/lib/save-on-directory.js';
import { AsyncQueue } from '@/lib/async-queue.js';
import { Download } from '@/fanbox/download.js';
import { waitForDOMContentLoaded } from '@/lib/wait-for-dom-content-loaded.js';

async function main() {
  const isLocal = GM_info.script.name.endsWith('(local)');

  try {
    hookXMLHttpRequest();
    startCollector();
    await waitForDOMContentLoaded(3000);

    // let directorySaveToggle = false;
    // const queue = new AsyncQueue<[postId: string, data: unknown]>();
    // const dirHook: HookHandlerType<FileSystemDirectoryHandle | null> = {
    //   context: null,
    //   async load(type, data, url, _contentType) {
    //     const matches = postInfoPattern.exec(url);
    //     if (type !== 'document' && matches !== null) {
    //       const postId = matches.groups!.postId!;
    //       const jsonData = await toJson([type, data] as unknown as LoadArgsType);
    //       queue.push([postId, jsonData]);
    //     }
    //   }
    // }
    // const queueSaveFunc = async (dir: FileSystemDirectoryHandle, as: AbortSignal) => {
    //   let [postId, data]: [string, unknown] = ['', ''];
    //   while ([postId, data] = await queue.take(as)) {
    //     console.log(`save ${postId} data`);
    //     const fileHandle = await dir.getFileHandle(`post.info.${postId}.json`, { create: true });
    //     const writeStream = await fileHandle.createWritable({
    //       keepExistingData: false
    //     });
    //     await writeStream.write(JSON.stringify(data));
    //     await writeStream.close();
    //   }
    // }
    // let abortController = new AbortController();
    // const directoryOpenFunc = async () => {
    //   try {
    //     if (!directorySaveToggle) {
    //       const handle = await openDirectory();
    //       if (handle === null) {
    //         alert('directory handle is null');
    //         return;
    //       }
    //       dirHook.context = handle;
    //       addHook(dirHook);
    //       queueSaveFunc(handle, abortController.signal);
    //       directorySaveToggle = true;
    //     } else {
    //       removeHook(dirHook);
    //       abortController.abort();
    //       abortController = new AbortController();
    //       directorySaveToggle = false;
    //     }
    //   } catch (e) {
    //     console.error(e);
    //   }
    // };

    drawInfoArea(<Download />);
  } catch (e) {
    console.error(e);
  }
}

main();
