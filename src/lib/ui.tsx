import { Accordion } from '@/component/accordion.js';
import { createRoot, type Handle, on, type RemixNode } from 'remix/component';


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

  const draw = () => requestIdleCallback(() => {
    console.log('draw');
    setTimeout(() => {
      const container = document.createElement('div');
      container.className = 'w-0 h-0';
      window.document.body.appendChild(container);
      const root = createRoot(container);
      root.render(<Area handlers={handles} />);
    }, 2000);
  });

  if (document.readyState === 'complete') {
    console.log('immediate drawing');
    draw();
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      console.log('wait for DOMContentLoaded');
      draw();
    });
  }
}
