import {type IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { type Handle, css } from 'remix/component';

type CssProps = Parameters<typeof css>[0];

interface Props {
  icon: IconDefinition;
  className?: string;
  styles?: CssProps;
  width: string;
  height: string;
};
export function FontAwesomeIcon(handle: Handle<Props>) {

  const { className, styles, width, height } = handle.props;

  return () => {
    const [viewWidth, viewHeight, _ligatures, _unicode, iconPathData] = handle.props.icon.icon;
    const baseProps = {
      width: width,
      height: height,
      viewBox: `0 0 ${viewWidth} ${viewHeight}`,
    };
    const props = className === undefined ? baseProps : { ...baseProps, className: className };

    return (
      <svg {...props} {...(styles !== undefined ? { mix: [css(styles)] } : {})}>
        <path d={typeof iconPathData === 'string' ? iconPathData : iconPathData.join('\n')} />
      </svg>
    );
  };
}
