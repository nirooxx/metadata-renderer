import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from '@docusaurus/router';
import { useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import OriginalNavbarMobileSidebarLayout from '@theme-original/Navbar/MobileSidebar/Layout';
import SearchBar from '@theme/SearchBar';
import type { Props } from '@theme/Navbar/MobileSidebar/Layout';

export default function NavbarMobileSidebarLayout({ header, ...props }: Props): ReactNode {
    const { shown, toggle } = useNavbarMobileSidebar();
    const location = useLocation();
    const route = location.pathname + location.search + location.hash;
    const previousRoute = useRef(route);
    const searchRef = useRef<HTMLDivElement>(null);
    const focusSearchAfterOpen = useRef(false);

    useEffect(() => {
        if (previousRoute.current !== route && shown) toggle();
        previousRoute.current = route;
    }, [route, shown, toggle]);

    useEffect(() => {
        function handleSearchShortcut(event: KeyboardEvent) {
            if (
                event.key.toLowerCase() !== 'k' ||
                !(event.ctrlKey || event.metaKey) ||
                event.altKey ||
                event.shiftKey
            ) {
                return;
            }

            // Capture the plugin's shortcut before its document listener focuses a hidden input.
            event.preventDefault();
            event.stopImmediatePropagation();
            if (searchRef.current?.closest<HTMLElement>('nav.navbar')?.inert) return;

            if (shown) {
                searchRef.current?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
            } else {
                focusSearchAfterOpen.current = true;
                toggle();
            }
        }

        document.addEventListener('keydown', handleSearchShortcut, true);
        return () => document.removeEventListener('keydown', handleSearchShortcut, true);
    }, [shown, toggle]);

    useEffect(() => {
        if (!shown || !focusSearchAfterOpen.current) return;
        focusSearchAfterOpen.current = false;
        searchRef.current?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
    }, [shown]);

    return (
        <OriginalNavbarMobileSidebarLayout
            {...props}
            header={
                <>
                    {header}
                    <div ref={searchRef} className="mobile-navbar-search" inert={!shown}>
                        {/* Keep the input ref available while the search index loads, even after closing. */}
                        <SearchBar />
                    </div>
                </>
            }
        />
    );
}
