import type { ReactNode } from 'react';
import clsx from 'clsx';
import { useWindowSize } from '@docusaurus/theme-common';
import OriginalNavbarSearch from '@theme-original/Navbar/Search';
import type { Props } from '@theme/Navbar/Search';

export default function NavbarSearch({ className, ...props }: Props): ReactNode {
    const windowSize = useWindowSize();

    if (windowSize === 'mobile') return null;

    return <OriginalNavbarSearch {...props} className={clsx(className, 'desktop-navbar-search')} />;
}
