import { Accordion } from '@/component/accordion.js';
import { waitForDOMContentLoaded } from '@/lib/wait-for-dom-content-loaded.js';
import { type Handle, type RemixNode } from 'remix/component';
import { portal } from '@/component/portal.js';


export interface Id {
  id: string;
}
export interface AreaProps {
  handlers: Array<RemixNode>;
};
function Area(handle: Handle<AreaProps>) {

  return () => {
    const { handlers } = handle.props;
    return (
      <Accordion propName='toolbox' className='bg-gray-700'>
        {handlers.map((handler) => {
          return handler;
        })}
      </Accordion>
    );
  };
}


export function drawInfoArea(...handles: Array<RemixNode>) {

  const draw = () => {
    console.log('draw');
    setTimeout(() => {
      const container = document.createElement('div');
      container.className = 'w-0 h-0';
      window.document.body.appendChild(container);
      portal(container, <Area handlers={handles} />);
    }, 2000);
  };

  waitForDOMContentLoaded(5000).then(() => {
    draw();
  });
}
