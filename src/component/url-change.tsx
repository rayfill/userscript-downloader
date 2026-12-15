import { type Handle, type RemixNode } from 'remix/component';
import { urlChangeIterator, stateHookStart } from '@/lib/state-hook.js';

interface Props {
  matcher: RegExp;
  children: RemixNode;
}
export function UrlChange(handle: Handle<Props>) {

  stateHookStart();
  let enabled = false;
  const enabler = async function () {
    for await (const changedUrl of urlChangeIterator()) {
      if (handle.signal.aborted) {
        break;
      }
      if (handle.props.matcher.test(changedUrl)) {
        if (enabled !== true) {
          handle.update();
        }
        enabled = true;
      } else {
        if (enabled !== false) {
          handle.update();
        }
        enabled = false;
      }
      handle.update();
    }
  };
  enabler();

  return () => {
    return enabled ? <div>{handle.props.children}</div> : null;
  };
}
