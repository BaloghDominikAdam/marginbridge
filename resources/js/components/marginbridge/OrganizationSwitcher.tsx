import { Link, router, usePage } from '@inertiajs/react';
import { Building2, Check, ChevronsUpDown, Plus } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';

export interface AvailableOrganizationItem {
    id: number;
    name: string;
    slug: string;
    countryCode: string;
    baseCurrency: 'EUR' | 'HUF';
    isDemo: boolean;
    role: string;
    isCurrent: boolean;
}

export function OrganizationSwitcher() {
    const page = usePage<{ availableOrganizations?: AvailableOrganizationItem[] }>();
    const organizations = page.props.availableOrganizations ?? [];
    const currentOrg = organizations.find((org) => org.isCurrent) ?? organizations[0];

    const handleSwitch = (orgId: number) => {
        if (currentOrg && currentOrg.id === orgId) return;
        router.post(`/organizations/${orgId}/switch`);
    };

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                        >
                            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Building2 className="size-4" />
                            </div>
                            <div className="grid flex-1 text-left text-xs leading-tight">
                                <span className="truncate font-semibold">
                                    {currentOrg ? currentOrg.name : 'Nincs kiválasztott cég'}
                                </span>
                                <span className="truncate text-[11px] text-muted-foreground">
                                    {currentOrg
                                        ? `${currentOrg.baseCurrency} • ${currentOrg.role}`
                                        : 'Új munkaterület'}
                                </span>
                            </div>
                            <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="start"
                        className="w-64 rounded-lg"
                        side="bottom"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="text-xs text-muted-foreground">
                            Elérhető cégek ({organizations.length})
                        </DropdownMenuLabel>
                        {organizations.map((org) => (
                            <DropdownMenuItem
                                key={org.id}
                                onClick={() => handleSwitch(org.id)}
                                className="flex items-center justify-between gap-2 p-2"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-xs font-medium">{org.name}</div>
                                    <div className="text-[11px] text-muted-foreground">
                                        {org.countryCode} • {org.baseCurrency} • {org.role}
                                    </div>
                                </div>
                                {org.isCurrent && <Check className="size-4 shrink-0 text-primary" />}
                            </DropdownMenuItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild className="p-2">
                            <Link
                                href="/onboarding/organization"
                                className="flex items-center gap-2 text-xs font-medium text-primary"
                            >
                                <Plus className="size-4" />
                                <span>Új cég létrehozása</span>
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
