import React from 'react';
import { useApp } from '@/lib/store';

export function NotificationsBadge() {
  const { notifications, currentUser } = useApp();
  
  if (!currentUser) return null;
  
  const unreadCount = notifications.filter(n => n.userId === currentUser.id && !n.read).length;
  
  if (unreadCount === 0) return null;
  
  return (
    <span className="ml-auto bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full flex items-center justify-center min-w-5">
      {unreadCount > 99 ? '99+' : unreadCount}
    </span>
  );
}
