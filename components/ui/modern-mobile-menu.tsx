import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export interface InteractiveMenuItem {
  label: string;
  icon: LucideIcon;
  to?: string;
  onClick?: () => void;
  active?: boolean;
  emphasis?: boolean;
  match?: (pathname: string) => boolean;
}

export interface InteractiveMenuProps {
  items: InteractiveMenuItem[];
  accentColor?: string;
  className?: string;
}

const defaultAccentColor = 'var(--component-active-color-default)';

export function InteractiveMenu({ items, accentColor, className }: InteractiveMenuProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const activeIndex = useMemo(
    () =>
      items.findIndex((item) => {
        if (item.active) {
          return true;
        }

        if (item.match) {
          return item.match(location.pathname);
        }

        if (!item.to) {
          return false;
        }

        return item.to === '/'
          ? location.pathname === '/'
          : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
      }),
    [items, location.pathname],
  );

  const navStyle = useMemo(
    () =>
      ({
        '--component-active-color': accentColor || defaultAccentColor,
      }) as React.CSSProperties,
    [accentColor],
  );

  return (
    <nav className={cn('modern-mobile-menu', className)} role="navigation" aria-label="Primary" style={navStyle}>
      {items.map((item, index) => {
        const isActive = index === activeIndex;
        const Icon = item.icon;

        return (
          <button
            key={`${item.label}-${index}`}
            type="button"
            className={cn('modern-mobile-menu__item', isActive && 'is-active', item.emphasis && 'is-emphasis')}
            onClick={() => {
              if (item.to) {
                navigate(item.to);
              } else {
                item.onClick?.();
              }
            }}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
            title={item.label}
          >
            <span className="modern-mobile-menu__icon">
              <Icon className="h-[1.15rem] w-[1.15rem]" />
            </span>
          </button>
        );
      })}
    </nav>
  );
}
