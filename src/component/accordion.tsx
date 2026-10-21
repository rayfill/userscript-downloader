import { faChevronCircleRight, faChevronCircleLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@/lib/fa.js';
import { type Handle, type RemixNode, css, on } from 'remix/component';

interface Args {
  children: RemixNode;
  initialOpened?: boolean;
  className?: string;
}
export function Accordion(handle: Handle<Args>) {
  const { initialOpened, className, children } = handle.props;
  let isOpen = initialOpened;
  let finalClassName = className === undefined ? 'flex justify-between' : `flex justify-between ${className}`;
  return () => {
    return <div className={`${finalClassName} ${isOpen ? 'translate-x-0' : '-translate-x-5/6'}`} mix={css({
    })} >
      {children}
      <button mix={on('click', (_ev) => {
        isOpen = !isOpen;
        handle.update();
      })} >
        <FontAwesomeIcon icon={isOpen ? faChevronCircleLeft : faChevronCircleRight} />
      </button>
    </div>
  };
}
