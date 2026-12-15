import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    BarChart3,
    CreditCard,
    FileUp,
    FolderKanban,
    LayoutGrid,
    Settings,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { OrganizationSwitcher } from '@/components/marginbridge/OrganizationSwitcher';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useI18n } from '@/i18n/I18nContext';
import type { NavItem } from '@/types';

export function AppSidebar() {
    const { t } = useI18n();

    const mainNavItems: NavItem[] = [
        {
            title: t.nav.dashboard,
            href: '/dashboard',
            icon: LayoutGrid,
        },
        {
            title: t.nav.projects,
            href: '/projects',
            icon: FolderKanban,
        },
        {
            title: t.nav.imports,
            href: '/imports',
            icon: FileUp,
        },
        {
            title: t.nav.exceptions,
            href: '/exceptions',
            icon: AlertTriangle,
        },
        {
            title: t.nav.reports,
            href: '/reports',
            icon: BarChart3,
        },
        {
            title: 'Előfizetés',
            href: '/billing',
            icon: CreditCard,
        },
        {
            title: t.nav.settings,
            href: '/organization-settings',
            icon: Settings,
        },
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild size="lg">
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <OrganizationSwitcher />
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
