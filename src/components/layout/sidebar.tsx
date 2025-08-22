
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bot, Gamepad2, Shield } from 'lucide-react';

import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface NavLink {
    href: string;
    label: string;
    icon: React.ElementType;
}

const links: NavLink[] = [
    { href: '/', label: 'Game', icon: Gamepad2 },
    { href: '/admin', label: 'Admin', icon: Shield },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <TooltipProvider>
            <aside className="hidden md:flex md:flex-col md:w-64 bg-card border-r">
                <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
                    <div className="flex items-center flex-shrink-0 px-4 gap-2">
                        <Bot className="w-8 h-8 text-primary" />
                        <h1 className="text-xl font-bold text-gray-50 tracking-wider">Aviator No1 Bot</h1>
                    </div>
                    <nav className="mt-5 flex-1 px-2 space-y-2">
                        {links.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Tooltip key={link.label}>
                                    <TooltipTrigger asChild>
                                        <Link
                                            href={link.href}
                                            className={cn(
                                                buttonVariants({ variant: isActive ? 'default' : 'ghost', size: 'lg' }),
                                                'w-full justify-start'
                                            )}
                                        >
                                            <link.icon className="mr-3 h-6 w-6" />
                                            {link.label}
                                        </Link>
                                    </TooltipTrigger>
                                    <TooltipContent side="right">
                                        {link.label}
                                    </TooltipContent>
                                </Tooltip>
                            );
                        })}
                    </nav>
                </div>
            </aside>
        </TooltipProvider>
    );
}
