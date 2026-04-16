import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { 
  LayoutDashboard, CheckSquare, MessageSquare, 
  Files, BarChart2, Table as TableIcon,
  LogOut, Menu, FolderKanban, CalendarClock,
  Award, Video, Bell
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { NotificationsBadge } from './notifications-badge';
import { Badge } from '@/components/ui/badge';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { currentUser, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/projects', label: 'Projects', icon: FolderKanban },
    { href: '/tasks', label: 'Tasks', icon: CheckSquare },
    { href: '/chat', label: 'Chat', icon: MessageSquare },
    { href: '/slots', label: 'Slots', icon: CalendarClock },
    { href: '/certificates', label: 'Certificates', icon: Award },
    { href: '/files', label: 'Files', icon: Files },
    { href: '/spreadsheet', label: 'Spreadsheet', icon: TableIcon },
    { href: '/meetings', label: 'Meetings', icon: Video },
    { href: '/notifications', label: 'Notifications', icon: Bell, hasBadge: true },
    { href: '/analytics', label: 'Analytics', icon: BarChart2 },
  ];

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'captain': return 'bg-red-500/10 text-red-500 border-red-200';
      case 'vice_captain': return 'bg-orange-500/10 text-orange-500 border-orange-200';
      case 'manager': return 'bg-blue-500/10 text-blue-500 border-blue-200';
      case 'strategist': return 'bg-purple-500/10 text-purple-500 border-purple-200';
      default: return 'bg-green-500/10 text-green-500 border-green-200';
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border text-sidebar-foreground">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-xl">X</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Innovate X</h2>
        </div>
        <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold ml-10">Platform</p>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto py-2">
        {navItems.map((item) => {
          const isActive = location === item.href || location.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href}>
              <div 
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-primary/10 text-primary font-medium' 
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                <span className="flex-1">{item.label}</span>
                {item.hasBadge && <NotificationsBadge />}
              </div>
            </Link>
          );
        })}
      </nav>

      {currentUser && (
        <div className="p-4 border-t border-sidebar-border mt-auto">
          <div className="flex items-center justify-between p-3 rounded-xl bg-sidebar-accent/50">
            <div className="flex items-center gap-3 overflow-hidden">
              <Avatar className="h-10 w-10 border-2 border-primary/20 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
                  {currentUser.initials}
                </AvatarFallback>
              </Avatar>
              <div className="overflow-hidden flex-1">
                <p className="text-sm font-medium truncate">{currentUser.name}</p>
                <Badge variant="outline" className={`text-[10px] h-4 px-1 py-0 uppercase mt-0.5 ${getRoleBadgeColor(currentUser.role)}`}>
                  {currentUser.role.replace('_', ' ')}
                </Badge>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => logout()} className="text-muted-foreground hover:text-destructive shrink-0">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 z-20 h-[100dvh] sticky top-0">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 border-b bg-card sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">X</span>
            </div>
            <h2 className="text-xl font-bold">Innovate X</h2>
          </div>
          
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Menu className="h-6 w-6" />
                <div className="absolute top-1 right-1">
                  <NotificationsBadge />
                </div>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 border-none">
              <SidebarContent />
            </SheetContent>
          </Sheet>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-muted/30">
          <div className="max-w-6xl mx-auto h-full relative z-0">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
