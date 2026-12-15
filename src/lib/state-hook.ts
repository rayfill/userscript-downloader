import { z } from 'zod';
import { callbackToAsyncIterable } from './async-iterators.js';

const stateType = z.object({
  url: z.string().pipe(z.url())
});
type StateType = z.infer<typeof stateType>;

const channelName = unsafeWindow.crypto.randomUUID();
const broadcastChannel = new BroadcastChannel(channelName);

export function urlChangeIterator(): AsyncIterable<string> {
  return callbackToAsyncIterable((yielder) => {
    const channel = new BroadcastChannel(channelName);
    channel.addEventListener('message', (ev) => {
      const state = stateType.parse(ev.data);
      yielder(state.url);
    });
  });
}

export function stateHookStart(interval = 1000) {
  let previousUrl: string | null = null;
  const timerId = setInterval(() => {
    const url = window.location.href;
    if (previousUrl !== url) {
      previousUrl = url;
      const state: StateType = {
        url: url,
      };
      broadcastChannel.postMessage(state);
    }
  }, interval);

  return () => clearInterval(timerId);
}
