import { AsyncQueue } from './async-queue.js';


type FilterType<T extends Node> = (node: Node, observer: MutationObserver) => Array<T>;
export function defaultFilter(node: Node): Array<Node> {
  return [node];
}

export interface Options {
  target?: boolean;
  addNode?: boolean;
  removeNode?: boolean;
};

export function mutation<T extends Node = Node>(
  target: Node,
  options: Options,
  filter: FilterType<T>,
  mutationObserverInit: MutationObserverInit = {
    subtree: true,
    childList: true,
    attributes: false,
    attributeOldValue: false,
    /* attributeFilter: [], */
    characterData: false,
    characterDataOldValue: false,
  }): AsyncIterable<T> {

  const endMarker = Symbol();
  const queue = new AsyncQueue<T | typeof endMarker>();
  const asyncIterable: AsyncIterable<T> = {
    [Symbol.asyncIterator](): AsyncIterator<T> {
      const asyncIterator: AsyncIterator<T> = {
        async next(): Promise<IteratorResult<T, any>> {
          const item = await queue.take();
          if (item === endMarker) {
            return { done: true, value: null };
          }
          return { done: false, value: item };
        }
      };
      return asyncIterator;
    }
  };

  const enableAddNode = options.addNode ?? false;
  const enableRemoveNode = options.removeNode ?? false;
  const enableTarget = options.target ?? false;

  const observer = new MutationObserver((records: Array<MutationRecord>, self: MutationObserver) => {
    records.forEach((record) => {
      if (enableTarget) {
        const targets = filter(record.target, self);
        targets.forEach((target) => {
          queue.push(target);
        });
      }

      if (enableAddNode) {
        record.addedNodes.forEach((addNode) => {
          const targets = filter(addNode, self);
          targets.forEach((target) => {
            queue.push(target);
          });
        });
      }

      if (enableRemoveNode) {
        record.removedNodes.forEach((removeNode) => {
          const targets = filter(removeNode, self);
          targets.forEach((target) => {
            queue.push(target);
          });
        });
      }
    });
  });
  console.log('observe start');
  observer.observe(target, mutationObserverInit);
  return asyncIterable;
}
