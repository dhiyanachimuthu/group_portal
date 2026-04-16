import React from 'react';
import { useApp } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Clock, CheckCircle2, AlertTriangle, CalendarClock, Award } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';

export default function Notifications() {
  const { notifications, currentUser, markNotificationRead, markAllNotificationsRead } = useApp();

  const myNotifications = notifications
    .filter(n => n.userId === currentUser?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = myNotifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'overdue_task': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'no_slot_tomorrow': return <CalendarClock className="w-5 h-5 text-orange-500" />;
      case 'skill_repetition': return <Clock className="w-5 h-5 text-blue-500" />;
      case 'certificate_update': return <Award className="w-5 h-5 text-green-500" />;
      case 'task_assigned': return <CheckCircle2 className="w-5 h-5 text-primary" />;
      default: return <Bell className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1 flex items-center gap-3">
            Notifications 
            {unreadCount > 0 && <Badge className="bg-primary">{unreadCount} new</Badge>}
          </h1>
          <p className="text-muted-foreground">Stay updated on your tasks and team activities.</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllNotificationsRead}>
            Mark all as read
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {myNotifications.map((notif, i) => (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            key={notif.id}
          >
            <Card className={`overflow-hidden transition-colors ${!notif.read ? 'bg-primary/5 border-primary/20' : 'bg-card'}`}>
              <CardContent className="p-4 flex gap-4 items-start">
                <div className={`p-2 rounded-full ${!notif.read ? 'bg-background shadow-sm' : 'bg-muted'}`}>
                  {getIcon(notif.type)}
                </div>
                <div className="flex-1 space-y-1">
                  <p className={`text-sm ${!notif.read ? 'font-medium' : 'text-muted-foreground'}`}>
                    {notif.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                  </p>
                </div>
                {!notif.read && (
                  <Button variant="ghost" size="sm" onClick={() => markNotificationRead(notif.id)}>
                    Mark Read
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {myNotifications.length === 0 && (
          <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-xl">
            <Bell className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>You're all caught up!</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
