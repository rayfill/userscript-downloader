import { FontAwesomeIcon } from '@/component/font-awesome-icon.js';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { type Handle, on } from 'remix/component';

interface Props {
  onClick: () => void;
};
export function DownloadIcon(handle: Handle<Props>) {

  return () => {
    return <div>
      <button mix={on('click', () => {
        handle.props.onClick();
      })} >
        <FontAwesomeIcon className='fill-current' width='1em' height='1em' icon={faDownload} />
      </button>
    </div>;
  };
}
