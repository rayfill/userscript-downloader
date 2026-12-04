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
    const basicClasses = ['fixed', 'top-0', 'right-0', 'w-auto', 'cursor-pointer', 'select-none'];
    return (
      <div className={(className === undefined ? basicClasses : [...basicClasses, className]).join(' ')} >
        <details className='group border rounded-lg p-1 bg-gray' open={defaultOpen ?? false} >
          <summary class='flex justify-between item-center cursor-pointer font-medium'>
            <span className='px-2 px-2 m-2'>{propName}</span>
            <FontAwesomeIcon height='2em' width='2em' className='transition-transform duration-300 group-open:rotate-180' icon={faCircleDown} />
          </summary>
          <div className='mt-3 txt-gray-600 flex flex-col'>
            {children}
          </div>
        </details>
      </div>
    );
  }
}
