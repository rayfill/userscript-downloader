import { createRoot, type Handle, on } from 'remix/component';

export type UpdateNameFunc = (newName: string) => void;
export type HandlerType = (handle: Handle<{}>, updateName: UpdateNameFunc) => void;
export type HandleType = [string, HandlerType];

interface Props {
  handlers: Array<[buttonName: string, handler: HandlerType]>;
};

function Area(handle: Handle<Props>) {
  const handlers = handle.props.handlers;
  let opened = false;
  const openClose: HandleType = ['open/close', (handle: Handle<{}>, _updateName: UpdateNameFunc) => {
    opened = !opened;
    handle.update();
  }];
  const handlerSets = [openClose, ...handlers].map(handler => ({
    name: handler[0],
    handlerFunc: handler[1],
  } as const));

  return () => {
    const width = (opened ? 'w-[90vw] overflow-scroll' : 'w-[10vw] overflow-hidden whitespace-nowrap');
    const className = `absolute z-[1000] ${width} bottom-[40px]`;
    return <div id='fanbox-downloader' className={className}>
             {handlerSets.map((handler, index) => {
               const { name, handlerFunc } = handler;
               return <button
                        className='border-1 border-black rounded-lg !text-black !bg-[lightgray] !w-auto m-2 p-4'
                        mix={[on('click', () => {
                          handlerFunc(handle, (newName: string) => {
                            handlerSets[index] = {
                              name: newName,
                              handlerFunc
                            };
                          });
                        })]}
               >{name}</button>;
             })}
           </div>;
  };
}

export function drawInfoArea(...handles: Array<HandleType>) {

  const draw = () => requestIdleCallback(() => {
    setTimeout(() => {
      const container = document.createElement('div');
      container.className = 'fixed bottom-[4vh] z-[1000] p-4'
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
