import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trophy, Star, Activity as ActivityIcon, Users, CheckCircle2, Clock, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { users, currentUser, tasks, apRecords, addAPRecord } = useApp();
  const [isGiveAPOpen, setIsGiveAPOpen] = useState(false);
  const [apAmount, setApAmount] = useState('');
  const [apNote, setApNote] = useState('');
  const [apUserId, setApUserId] = useState('');

  const usersWithAP = users.map(user => {
    const userAp = apRecords.filter(r => r.userId === user.id).reduce((sum, r) => sum + r.ap, 0);
    return { ...user, totalAp: userAp };
  });

  const totalAP = usersWithAP.reduce((sum, user) => sum + user.totalAp, 0);
  const sortedUsers = [...usersWithAP].sort((a, b) => b.totalAp - a.totalAp);
  const currentUserAp = usersWithAP.find(u => u.id === currentUser?.id)?.totalAp || 0;

  const myTasks = tasks.filter(t => t.assigneeId === currentUser?.id);
  const completedTasks = myTasks.filter(t => t.status === 'completed').length;

  const handleGiveAP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apUserId || !apAmount || !apNote) return;
    
    addAPRecord({
      userId: apUserId,
      ap: parseInt(apAmount),
      updatedBy: currentUser!.id,
      note: apNote
    });
    
    setIsGiveAPOpen(false);
    setApAmount('');
    setApNote('');
    setApUserId('');
  };

  // Group AP by date for the chart
  const apByDate = apRecords.reduce((acc, record) => {
    const date = record.date.split('T')[0];
    if (!acc[date]) acc[date] = 0;
    acc[date] += record.ap;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(apByDate).sort(([a], [b]) => a.localeCompare(b)).map(([date, ap]) => ({
    date: format(new Date(date), 'MMM d'),
    ap
  }));

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {currentUser?.name}.</p>
        </div>
        
        {currentUser?.role === 'manager' && (
          <Button onClick={() => setIsGiveAPOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Give AP
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My AP</CardTitle>
            <Trophy className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{currentUserAp}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Team Total AP</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAP}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Tasks Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedTasks} / {myTasks.length}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Team AP Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} />
                  <YAxis tick={{fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} />
                  <RechartsTooltip 
                    contentStyle={{backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px'}}
                  />
                  <Line type="monotone" dataKey="ap" stroke="hsl(var(--primary))" strokeWidth={2} dot={{r: 4, fill: 'hsl(var(--primary))'}} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm border-2 border-dashed rounded-lg">
                No AP data yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Leaderboard</CardTitle>
            <CardDescription>Top performers by AP</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {sortedUsers.map((user, index) => (
                <div key={user.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 text-center font-bold ${index === 0 ? 'text-primary' : index === 1 ? 'text-blue-500' : index === 2 ? 'text-purple-500' : 'text-muted-foreground'}`}>
                      {index + 1}
                    </div>
                    <Avatar className="h-9 w-9 border">
                      <AvatarFallback>{user.initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs text-muted-foreground mt-1 capitalize">{user.role.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    {user.totalAp} AP
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isGiveAPOpen} onOpenChange={setIsGiveAPOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Award Activity Points</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleGiveAP} className="space-y-4">
            <div className="space-y-2">
              <Label>Select User</Label>
              <Select value={apUserId} onValueChange={setApUserId} required>
                <SelectTrigger><SelectValue placeholder="Select team member" /></SelectTrigger>
                <SelectContent>
                  {users.map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.name} ({u.role})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Amount (AP)</Label>
              <Input type="number" required min="1" value={apAmount} onChange={e => setApAmount(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Reason / Note</Label>
              <Input required value={apNote} onChange={e => setApNote(e.target.value)} placeholder="e.g., Completed extra tasks" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsGiveAPOpen(false)}>Cancel</Button>
              <Button type="submit">Award AP</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
