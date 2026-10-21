import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {} from '@fortawesome/free-regular-svg-icons';
import { type Handle, css } from 'remix/component';

type CssProps = Parameters<typeof css>[0];

interface Args {
  icon: IconDefinition;
  size?: 'xs' | 'sm' | 'lg' | '2x' | '3x' | '5x' | '7x' | '10x' | number;
  spin?: boolean;
  className?: string;
  style?: CssProps;
}


export function FontAwesomeIcon(args: Handle<Args>) {
  const { icon, size, spin, className, style } = args.props;
  const [width, height, , , paths] = icon.icon;
  const viewBox = `0 0 ${width} ${height}`;

  const sizeStyle = typeof size === 'number' ? { width: `${size}px`, height: `${size}px` } : {};
  const spinClass = spin ? 'animate-spin' : '';

  const finalClass = className === undefined ? [spinClass] : [className, spinClass];

  return () => {
    return <svg
             mix={style !== undefined ? [css(style)]: []}
             viewBox={viewBox}
             aria-hidden='true'
             role='img'
             width='1em'
             height='1em'
             style={{ ...sizeStyle }}
             className={finalClass.join(' ')}
    >{typeof paths === 'string' ? paths : paths.join('\n')}</svg>;
  };
}
