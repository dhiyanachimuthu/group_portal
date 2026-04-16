import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Video, Calendar, Clock, Plus, ExternalLink } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import { motion } from 'framer-motion';

export default function Meetings() {
  const { meetings, users, currentUser, createMeeting } = useApp();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [meetLink, setMeetLink] = useState('');

  const canCreate = currentUser?.role !== 'member';

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date || !time || !meetLink || !currentUser) return;
    
    createMeeting({
      title,
      date,
      time,
      meetLink,
      createdBy: currentUser.id
    });
    
    setIsCreateOpen(false);
    setTitle('');
    setDate('');
    setTime('');
    setMeetLink('');
  };

  const sortedMeetings = [...meetings].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`);
    const dateB = new Date(`${b.date}T${b.time}`);
    return dateB.getTime() - dateA.getTime();
  });

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Meetings</h1>
          <p className="text-muted-foreground">Team syncs and discussions.</p>
        </div>
        {canCreate && (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="w-4 h-4 mr-2" /> Schedule Meeting</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Schedule Meeting</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Weekly Sync" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input type="date" required value={date} onChange={e => setDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Time</Label>
                    <Input type="time" required value={time} onChange={e => setTime(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Meeting Link</Label>
                  <Input type="url" required value={meetLink} onChange={e => setMeetLink(e.target.value)} placeholder="https://meet.google.com/..." />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                  <Button type="submit">Schedule</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sortedMeetings.map(meeting => {
          const meetingDate = new Date(`${meeting.date}T${meeting.time}`);
          const past = isPast(meetingDate) && !isToday(meetingDate);
          const today = isToday(meetingDate);
          const creator = users.find(u => u.id === meeting.createdBy);

          return (
            <Card key={meeting.id} className={`flex flex-col ${past ? 'opacity-60 bg-muted/50' : 'border-primary/20 bg-card'}`}>
              <CardContent className="p-5 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${today ? 'bg-primary text-primary-foreground' : past ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
                    <Video className="w-6 h-6" />
                  </div>
                  {today && <Badge className="bg-primary">Today</Badge>}
                  {past && <Badge variant="secondary">Completed</Badge>}
                  {!today && !past && <Badge variant="outline" className="text-primary border-primary/20">Upcoming</Badge>}
                </div>
                
                <h3 className="font-bold text-lg mb-1">{meeting.title}</h3>
                
                <div className="space-y-2 mt-4 mb-6 text-sm text-muted-foreground flex-1">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> {format(new Date(meeting.date), 'EEEE, MMMM d, yyyy')}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" /> {meeting.time}
                  </div>
                  <div className="text-xs pt-2">
                    Scheduled by {creator?.name}
                  </div>
                </div>

                <Button 
                  variant={past ? "secondary" : "default"} 
                  className="w-full" 
                  asChild
                >
                  <a href={meeting.meetLink} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" /> Join Meeting
                  </a>
                </Button>
              </CardContent>
            </Card>
          );
        })}

        {meetings.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
            No meetings scheduled.
          </div>
        )}
      </div>
    </motion.div>
  );
}
