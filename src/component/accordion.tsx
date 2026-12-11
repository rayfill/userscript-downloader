import { FontAwesomeIcon } from './font-awesome-icon.js';
import { type Handle, type RemixNode } from 'remix/component';
import { faCircleDown } from '@fortawesome/free-solid-svg-icons';

interface Props {
  children: RemixNode;
  propName: string;
  defaultOpen?: boolean;
  className?: string;
};

export function Accordion(handle: Handle<Props>) {

  const { children, propName, defaultOpen } = handle.props;

  return () => {
    const { className } = handle.props;
    const basicClasses = ['fixed', 'top-0', 'right-0', 'w-56', 'cursor-pointer', 'select-none', 'z-1000'];
    return (
      <div className={(className === undefined ? basicClasses : [...basicClasses, className]).join(' ')} >
        <details className='group border border-solid rounded-lg p-1 bg-gray' open={defaultOpen ?? false} >
          <summary class='flex justify-between item-center cursor-pointer font-medium'>
            <div className='whitespace-nowrap px-2 w-auto'>
                <FontAwesomeIcon height='1em' width='1em' className='inline transition-transform duration-300 group-open:rotate-180' icon={faCircleDown} />{propName}
            </div>
          </summary>
          <div className='mt-3 txt-gray-600 flex flex-col'>
            {children}
          </div>
        </details>
      </div>
    );
  }
}
