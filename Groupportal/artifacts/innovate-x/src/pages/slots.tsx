import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { CalendarClock, CheckCircle2, Clock } from 'lucide-react';
import { predefinedSkills } from '@/lib/data';
import { format, addDays, isSameDay } from 'date-fns';
import { motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';

export default function Slots() {
  const { slots, currentUser, bookSlot, toggleSlotCompletion } = useApp();
  const { toast } = useToast();
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [skill, setSkill] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');

  const now = new Date();
  const tomorrow = addDays(now, 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !skill || !startTime || !endTime) return;

    if (endTime <= startTime) {
      toast({ variant: 'destructive', title: "Invalid time", description: "End time must be after start time." });
      return;
    }

    // Check overlaps for tomorrow
    const userSlots = slots.filter(s => s.userId === currentUser.id && s.date === tomorrowStr);
    const hasOverlap = userSlots.some(s => 
      (startTime >= s.startTime && startTime < s.endTime) ||
      (endTime > s.startTime && endTime <= s.endTime) ||
      (startTime <= s.startTime && endTime >= s.endTime)
    );

    if (hasOverlap) {
      toast({ variant: 'destructive', title: "Slot overlap", description: "You already have a slot booked during this time." });
      return;
    }

    bookSlot({
      userId: currentUser.id,
      skill,
      date: tomorrowStr,
      startTime,
      endTime
    });

    setIsBookOpen(false);
    toast({ title: "Slot Booked", description: `You have successfully booked ${skill} for tomorrow.` });
  };

  const mySlots = slots.filter(s => s.userId === currentUser?.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const hasSlotTomorrow = mySlots.some(s => s.date === tomorrowStr);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Skill Slots</h1>
          <p className="text-muted-foreground">Book time to practice and develop your skills.</p>
        </div>
        <Button onClick={() => setIsBookOpen(true)}>Book for Tomorrow</Button>
      </div>

      {!hasSlotTomorrow && (
        <Card className="border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900/50">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CalendarClock className="h-5 w-5 text-red-600 dark:text-red-400" />
              <p className="text-sm font-medium text-red-800 dark:text-red-400">You haven't booked a skill slot for tomorrow yet!</p>
            </div>
            <Button size="sm" variant="outline" className="border-red-200 text-red-600 hover:bg-red-100" onClick={() => setIsBookOpen(true)}>Book Now</Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>My Booked Slots</CardTitle>
        </CardHeader>
        <CardContent>
          {mySlots.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No slots booked.</div>
          ) : (
            <div className="space-y-4">
              {mySlots.map(slot => {
                const isPastSlot = new Date(slot.date) < new Date(now.toISOString().split('T')[0]);
                const isTomSlot = slot.date === tomorrowStr;

                return (
                  <div key={slot.id} className={`flex items-center justify-between p-4 rounded-xl border ${slot.completed ? 'bg-green-50/50 dark:bg-green-950/10 border-green-100 dark:border-green-900/30' : 'bg-card'}`}>
                    <div className="flex items-start gap-4">
                      <div className="bg-primary/10 text-primary p-3 rounded-lg flex flex-col items-center justify-center min-w-16">
                        <span className="text-xs font-bold uppercase">{format(new Date(slot.date), 'MMM')}</span>
                        <span className="text-xl font-bold">{format(new Date(slot.date), 'dd')}</span>
                      </div>
                      <div>
                        <h3 className="font-bold flex items-center gap-2">
                          {slot.skill}
                          {isTomSlot && <Badge variant="secondary" className="text-[10px]">Tomorrow</Badge>}
                        </h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <Clock className="w-3 h-3" /> {slot.startTime} - {slot.endTime}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {slot.completed ? (
                        <Badge className="bg-green-500 text-white">Completed</Badge>
                      ) : isPastSlot ? (
                        <Badge variant="destructive">Missed</Badge>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => toggleSlotCompletion(slot.id)}
                          className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-2" /> Mark Complete
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isBookOpen} onOpenChange={setIsBookOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book Slot for Tomorrow ({format(tomorrow, 'MMM d, yyyy')})</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleBook} className="space-y-4">
            <div className="space-y-2">
              <Label>Skill</Label>
              <Select value={skill} onValueChange={setSkill} required>
                <SelectTrigger><SelectValue placeholder="Select a skill to practice" /></SelectTrigger>
                <SelectContent>
                  {predefinedSkills.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Time</Label>
                <Input type="time" required value={startTime} onChange={e => setStartTime(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>End Time</Label>
                <Input type="time" required value={endTime} onChange={e => setEndTime(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsBookOpen(false)}>Cancel</Button>
              <Button type="submit">Confirm Booking</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
