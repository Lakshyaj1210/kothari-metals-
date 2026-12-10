import { forwardRef } from 'react';
import { Link, LinkProps, useLocation, useNavigate } from 'react-router-dom';
import { navigateWithTransition } from '../lib/transition';

export interface TransitionLinkProps extends LinkProps {
  onBeforeNavigate?: () => void;
  onTransitionFinished?: () => void;
  download?: boolean;
}

function isModifiedEvent(e: React.MouseEvent<HTMLAnchorElement>): boolean {
  return Boolean(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey);
}

export const TransitionLink = forwardRef<HTMLAnchorElement, TransitionLinkProps>(
  function TransitionLink(
    { to, onClick, target, download, onBeforeNavigate, onTransitionFinished, ...rest },
    ref,
  ) {
    const location = useLocation();
    const navigate = useNavigate();

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      if (e.button !== 0 || isModifiedEvent(e)) return;
      if (target && target !== '_self') return;
      if (download) return;

      const dest =
        typeof to === 'string' ? to : `${to.pathname ?? ''}${to.search ?? ''}${to.hash ?? ''}`;
      if (!dest) return;
      if (
        dest.startsWith('http://') ||
        dest.startsWith('https://') ||
        dest.startsWith('mailto:') ||
        dest.startsWith('tel:') ||
        dest.startsWith('#')
      ) {
        return;
      }

      const currentFull = `${location.pathname}${location.search}${location.hash}`;
      if (dest === currentFull) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      navigateWithTransition(navigate, to, {
        onBeforeNavigate,
        onFinished: onTransitionFinished,
      });
    };

    return (
      <Link ref={ref} to={to} target={target} download={download} onClick={handleClick} {...rest} />
    );
  },
);
