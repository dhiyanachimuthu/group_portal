import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, MoreVertical, Calendar, Flag } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { format, isPast, isToday } from 'date-fns';
import { motion } from 'framer-motion';

export default function Tasks() {
  const { tasks, users, createTask, updateTaskStatus, currentUser } = useApp();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTaskData, setNewTaskData] = useState({
    title: '',
    description: '',
    assigneeId: '',
    deadline: '',
    priority: 'medium' as 'low' | 'medium' | 'high'
  });

  const columns = ['pending', 'in_progress', 'review', 'completed'] as const;
  
  const canCreateTask = currentUser?.role === 'captain' || currentUser?.role === 'vice_captain';

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newTaskData.title || !newTaskData.assigneeId || !newTaskData.deadline) return;

    createTask({
      title: newTaskData.title,
      description: newTaskData.description,
      assigneeId: newTaskData.assigneeId,
      createdBy: currentUser.id,
      status: 'pending',
      deadline: new Date(newTaskData.deadline).toISOString(),
      priority: newTaskData.priority
    });

    setIsAddOpen(false);
    setNewTaskData({ title: '', description: '', assigneeId: '', deadline: '', priority: 'medium' });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-destructive bg-destructive/10 border-destructive/20';
      case 'medium': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'low': return 'text-green-500 bg-green-500/10 border-green-500/20';
      default: return '';
    }
  };

  const isTaskOverdue = (task: any) => {
    return task.status !== 'completed' && (isPast(new Date(task.deadline)) && !isToday(new Date(task.deadline)));
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Tasks</h1>
          <p className="text-muted-foreground">Manage assignments and track progress.</p>
        </div>
        {canCreateTask && (
          <Button onClick={() => setIsAddOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> New Task
          </Button>
        )}
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4 pb-6 min-h-0 overflow-x-auto">
        {columns.map(status => {
          const columnTasks = tasks.filter(t => t.status === status);
          return (
            <div key={status} className="flex flex-col bg-muted/30 rounded-xl p-4 border border-border/50 min-h-[500px]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold capitalize">{status.replace('_', ' ')}</h3>
                <Badge variant="secondary">{columnTasks.length}</Badge>
              </div>
              <div className="flex-1 space-y-3">
                {columnTasks.map(task => {
                  const assignee = users.find(u => u.id === task.assigneeId);
                  const isOverdue = isTaskOverdue(task);
                  const canEdit = currentUser?.id === task.assigneeId || canCreateTask;

                  return (
                    <Card key={task.id} className={`border-border/50 bg-card ${isOverdue ? 'border-destructive border-2' : ''}`}>
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start mb-2">
                          <Badge variant="outline" className={`text-[10px] uppercase font-bold tracking-wider ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </Badge>
                          
                          {canEdit && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-6 w-6 -mr-1">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem disabled className="font-medium text-xs text-muted-foreground">Move to...</DropdownMenuItem>
                                {columns.filter(c => c !== status).map(c => (
                                  <DropdownMenuItem key={c} onClick={() => updateTaskStatus(task.id, c)}>
                                    {c.replace('_', ' ')}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                        <h4 className="font-semibold text-sm mb-1">{task.title}</h4>
                        {task.description && <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{task.description}</p>}
                        
                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                          <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-destructive font-semibold' : 'text-muted-foreground'}`}>
                            <Calendar className="w-3 h-3" />
                            {format(new Date(task.deadline), 'MMM d')}
                          </div>
                          <Avatar className="h-6 w-6 border border-background" title={assignee?.name}>
                            <AvatarFallback className="text-[10px]">{assignee?.initials}</AvatarFallback>
                          </Avatar>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Task</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input required value={newTaskData.title} onChange={e => setNewTaskData({...newTaskData, title: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={newTaskData.description} onChange={e => setNewTaskData({...newTaskData, description: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={newTaskData.priority} onValueChange={(val: any) => setNewTaskData({...newTaskData, priority: val})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Deadline</Label>
                <Input type="date" required value={newTaskData.deadline} onChange={e => setNewTaskData({...newTaskData, deadline: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Assignee</Label>
              <Select value={newTaskData.assigneeId} onValueChange={(val) => setNewTaskData({...newTaskData, assigneeId: val})}>
                <SelectTrigger><SelectValue placeholder="Select user" /></SelectTrigger>
                <SelectContent>
                  {users.map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>Cancel</Button>
              <Button type="submit">Create Task</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
