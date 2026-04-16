import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Users, Trash2, CheckCircle2, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export default function Projects() {
  const { projects, currentUser, users, createProject, deleteProject, requestJoinProject, joinRequests, handleJoinRequest } = useApp();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !currentUser) return;

    createProject({
      title,
      description,
      creatorId: currentUser.id,
      memberIds: [currentUser.id],
      status: 'active'
    });

    setIsCreateOpen(false);
    setTitle('');
    setDescription('');
  };

  // Only show pending requests for projects created by current user OR if current user is captain
  const pendingRequests = joinRequests.filter(r => 
    r.status === 'pending' && 
    (currentUser?.role === 'captain' || projects.find(p => p.id === r.projectId)?.creatorId === currentUser?.id)
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Projects</h1>
          <p className="text-muted-foreground">Manage and join team projects.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>Create Project</Button>
      </div>

      {pendingRequests.length > 0 && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20 dark:border-orange-900/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg text-orange-800 dark:text-orange-400">Pending Join Requests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingRequests.map(request => {
              const project = projects.find(p => p.id === request.projectId);
              const user = users.find(u => u.id === request.userId);
              if (!project || !user) return null;
              
              return (
                <div key={request.id} className="flex items-center justify-between bg-white dark:bg-black/20 p-3 rounded-lg border border-orange-100 dark:border-orange-900/30">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8"><AvatarFallback>{user.initials}</AvatarFallback></Avatar>
                    <div>
                      <p className="text-sm font-medium">{user.name} wants to join <span className="font-bold">{project.title}</span></p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleJoinRequest(request.id, 'rejected')}>Reject</Button>
                    <Button size="sm" onClick={() => handleJoinRequest(request.id, 'accepted')}>Accept</Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map(project => {
          const creator = users.find(u => u.id === project.creatorId);
          const isMember = project.memberIds.includes(currentUser?.id || '');
          const hasRequested = joinRequests.some(r => r.projectId === project.id && r.userId === currentUser?.id && r.status === 'pending');
          const canDelete = currentUser?.role === 'captain' || project.creatorId === currentUser?.id;

          return (
            <Card key={project.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <Badge variant={project.status === 'active' ? 'default' : 'secondary'} className="mb-2">
                    {project.status}
                  </Badge>
                  {canDelete && (
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => deleteProject(project.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <CardTitle className="text-xl">{project.title}</CardTitle>
                <CardDescription className="line-clamp-2">{project.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" /> {project.memberIds.length} members
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" /> {format(new Date(project.createdAt), 'MMM d, yyyy')}
                  </div>
                </div>
                <div className="text-sm">
                  <span className="font-medium">Creator: </span>
                  {creator?.name}
                </div>
              </CardContent>
              <CardFooter className="pt-4 border-t border-border/50">
                {isMember ? (
                  <Button variant="secondary" className="w-full pointer-events-none text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20">
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Joined
                  </Button>
                ) : hasRequested ? (
                  <Button variant="outline" className="w-full pointer-events-none text-orange-500">
                    Request Pending
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full" onClick={() => requestJoinProject(project.id)}>
                    Join Project
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label>Project Title</Label>
              <Input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Mobile App Redesign" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea required value={description} onChange={e => setDescription(e.target.value)} placeholder="What is this project about?" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button type="submit">Create Project</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
