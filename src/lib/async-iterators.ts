type Yield<T> = { type: 'yield', value: T, done?: boolean } | { type: 'error', error: unknown };
type Yielder<T> = (value: T) => void;
type YieldFunction<T> = (ctx: Yielder<T>) => (void | Promise<void>);
type CallbackType<T> = YieldFunction<T>;
export function callbackToAsyncIterable<T>(callback: CallbackType<T>): AsyncIterable<T> {

  const term: unique symbol = Symbol();
  const buffer: Array<Yield<T> | typeof term> = [];
  const wakers: Array<() => void> = [];
  (async function generator() {
    const donePromise = new Promise<void>((resolve) => {
      try {
        const result = (callback((value: T, done: boolean = false) => {
          buffer.push({
            type: 'yield',
            value: value,
            done,
          });
          wakers.forEach((wake) => wake());
          wakers.length = 0;
          if (done) {
            resolve();
          }
        }));
        if (result instanceof Promise) {
          result.then(() => resolve());
        }
      } catch (e) {
        if (e !== term) {
          buffer.push({ type: 'error', error: e });
          wakers.forEach((wake) => wake());
          wakers.length = 0;
          buffer.push(term);
        }
        resolve();
      }
    });
    return await donePromise;
  })();

  const asyncIterable: AsyncIterable<T> = {
    [Symbol.asyncIterator](): AsyncIterator<T> {
      const asyncIterator: AsyncIterator<T> = {
        async next(): Promise<IteratorResult<T>> {
          while (buffer.length === 0) {
            await new Promise<void>((resolve) => {
              wakers.push(resolve);
            });
          }

          const value = buffer.shift();
          if (value === undefined) {
            throw new Error('invalid iterator state exception');
          }
          if (value === term) {
            return { value: null, done: true };
          }
          if (value.type === 'error') {
            throw value.error;
          }
          const result = {
            value: value.value,
            ... (value.done ? { done: true } : { done: false })
          } as const;
          return result;
        }
      };

      return asyncIterator;
    }
  };

  return asyncIterable;
}
