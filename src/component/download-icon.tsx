import { FontAwesomeIcon } from '@/component/font-awesome-icon.js';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { type Handle, on } from 'remix/component';

interface Props {
  onClick: () => void;
};
export function DownloadIcon(handle: Handle<Props>) {

  return () => {
    return <div className='flex min-h-full'>
      <button className='items-stretch' mix={on('click', () => {
        handle.props.onClick();
      })} >
        <FontAwesomeIcon className='fill-[rgb(113,118,123)]' width='1em' height='1em' icon={faDownload} />
      </button>
    </div>;
  };
}
