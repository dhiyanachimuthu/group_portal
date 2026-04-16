import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Send, Hash, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

export default function Chat() {
  const { messages, users, currentUser, channels, createChannel, sendMessage } = useApp();
  const [activeChannelId, setActiveChannelId] = useState('global');
  const [inputText, setInputText] = useState('');
  const [newChannelName, setNewChannelName] = useState('');
  const [isChannelOpen, setIsChannelOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeChannelId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(activeChannelId, inputText.trim());
    setInputText('');
  };

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    createChannel(newChannelName.trim());
    setNewChannelName('');
    setIsChannelOpen(false);
  };

  const currentMessages = messages.filter(m => m.channelId === activeChannelId);
  const activeChannel = channels.find(c => c.id === activeChannelId);
  const canCreateChannel = currentUser?.role === 'strategist';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="h-[calc(100vh-8rem)] flex max-w-6xl mx-auto gap-4">
      {/* Channels Sidebar */}
      <Card className="w-64 flex flex-col overflow-hidden hidden md:flex border-border/50 bg-card">
        <div className="p-4 border-b border-border/50 flex justify-between items-center">
          <h2 className="font-bold">Channels</h2>
          {canCreateChannel && (
            <Dialog open={isChannelOpen} onOpenChange={setIsChannelOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6"><Plus className="h-4 w-4" /></Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Create Channel</DialogTitle></DialogHeader>
                <form onSubmit={handleCreateChannel} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Channel Name</Label>
                    <Input required value={newChannelName} onChange={e => setNewChannelName(e.target.value)} placeholder="e.g., ui-design" />
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsChannelOpen(false)}>Cancel</Button>
                    <Button type="submit">Create</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {channels.map(channel => (
            <button
              key={channel.id}
              onClick={() => setActiveChannelId(channel.id)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
                activeChannelId === channel.id 
                  ? 'bg-primary/10 text-primary font-medium' 
                  : 'hover:bg-muted text-muted-foreground'
              }`}
            >
              <Hash className="w-4 h-4" /> {channel.name}
            </button>
          ))}
        </div>
      </Card>

      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col overflow-hidden border-border/50 shadow-sm bg-card">
        <div className="p-4 border-b border-border/50 bg-muted/20">
          <h2 className="font-bold flex items-center gap-2">
            <Hash className="w-5 h-5 text-muted-foreground" /> {activeChannel?.name}
          </h2>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
          {currentMessages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
              No messages yet. Start the conversation!
            </div>
          ) : (
            currentMessages.map((msg, index) => {
              const sender = users.find(u => u.id === msg.senderId);
              const isMe = msg.senderId === currentUser?.id;
              const showHeader = index === 0 || currentMessages[index - 1].senderId !== msg.senderId;

              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[85%] ${isMe ? 'ml-auto' : 'mr-auto'}`}>
                  {showHeader && (
                    <div className={`flex items-center gap-2 mb-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-[10px]">{sender?.initials}</AvatarFallback>
                      </Avatar>
                      <span className="text-xs font-medium text-muted-foreground">{sender?.name}</span>
                      <span className="text-[10px] text-muted-foreground/60">{format(new Date(msg.timestamp), 'h:mm a')}</span>
                    </div>
                  )}
                  <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                    isMe 
                      ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                      : 'bg-muted text-foreground rounded-tl-sm border border-border/50'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 bg-background border-t border-border/50">
          <form onSubmit={handleSend} className="flex gap-2">
            <Input 
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              placeholder={`Message #${activeChannel?.name}...`} 
              className="flex-1"
            />
            <Button type="submit" size="icon" disabled={!inputText.trim()} className={inputText.trim() ? "bg-primary" : ""}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </Card>
    </motion.div>
  );
}
