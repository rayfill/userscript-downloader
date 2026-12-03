
type CallbackType<T> = (func: (value: T) => (void | Promise<void>)) => void;
export function CallbackToAsyncIterable<T>(callback: CallbackType<T>): AsyncIterable<T> {

  const buffer: Array<T> = [];
  const wakers: Array<() => void> = [];
  callback((value) => {
    buffer.push(value);
    wakers.forEach((waker) => waker());
    wakers.length = 0;
  });

  const asyncIterable: AsyncIterable<T> = {
    [Symbol.asyncIterator](): AsyncIterator<T> {
      const asyncIterator: AsyncIterator<T> = {
        async next(): Promise<IteratorResult<T>> {
          while (buffer.length === 0) {
            await new Promise<void>((resolve) => {
              wakers.push(resolve);
            });
          }

          const value = buffer.shift() as T;
          return { value: value, done: false };
        }
      };

      return asyncIterator;
    }
  };

  return asyncIterable;
}
