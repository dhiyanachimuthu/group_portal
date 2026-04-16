import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Lock, Unlock, Users } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';

export default function SpreadsheetPage() {
  const { spreadsheets, users, currentUser, createSpreadsheet, updateSpreadsheetRow, toggleSpreadsheetLock } = useApp();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [columnsStr, setColumnsStr] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !columnsStr || !currentUser) return;

    const columns = columnsStr.split(',').map(c => c.trim()).filter(Boolean);
    
    createSpreadsheet({
      title,
      columns,
      rows: [],
      creatorId: currentUser.id,
      locked: false
    });

    setIsCreateOpen(false);
    setTitle('');
    setColumnsStr('');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Spreadsheets</h1>
          <p className="text-muted-foreground">Collaborative tabular data views.</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> New Sheet</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Spreadsheet</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., API Endpoints Tracker" />
              </div>
              <div className="space-y-2">
                <Label>Columns (comma-separated)</Label>
                <Input required value={columnsStr} onChange={e => setColumnsStr(e.target.value)} placeholder="e.g., Name, Status, Assignee" />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button type="submit">Create</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex-1 space-y-8 overflow-y-auto pb-8">
        {spreadsheets.map(sheet => {
          const isCreator = sheet.creatorId === currentUser?.id;
          const isReadOnly = sheet.locked && !isCreator && currentUser?.role !== 'captain';
          const creator = users.find(u => u.id === sheet.creatorId);

          return (
            <Card key={sheet.id} className="flex flex-col bg-card overflow-hidden">
              <CardHeader className="bg-muted/30 border-b border-border/50 py-3 px-4 flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle className="text-lg">{sheet.title}</CardTitle>
                  <Badge variant="outline" className="text-xs font-normal">Created by {creator?.name}</Badge>
                </div>
                <div className="flex gap-2">
                  {sheet.locked ? <Badge variant="secondary"><Lock className="w-3 h-3 mr-1"/> Locked</Badge> : null}
                  {(isCreator || currentUser?.role === 'captain') && (
                    <Button variant="ghost" size="sm" onClick={() => toggleSpreadsheetLock(sheet.id)}>
                      {sheet.locked ? <Unlock className="w-4 h-4 mr-2"/> : <Lock className="w-4 h-4 mr-2"/>}
                      {sheet.locked ? 'Unlock' : 'Lock'}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="text-xs text-muted-foreground bg-muted/10 uppercase">
                    <tr>
                      <th className="px-4 py-2 border-b border-border/50 w-10 text-center">#</th>
                      {sheet.columns.map((col, i) => (
                        <th key={i} className="px-4 py-2 border-b border-l border-border/50 min-w-[150px]">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {sheet.rows.map((row, rowIndex) => (
                      <tr key={row.id} className="hover:bg-muted/10 transition-colors">
                        <td className="px-4 py-2 text-center text-muted-foreground border-r border-border/50 text-xs bg-muted/5">
                          {rowIndex + 1}
                        </td>
                        {sheet.columns.map((_, colIndex) => (
                          <td key={colIndex} className="p-0 border-r border-border/50 last:border-r-0">
                            <Input
                              value={row.cells[colIndex] || ''}
                              onChange={(e) => {
                                const newCells = [...row.cells];
                                newCells[colIndex] = e.target.value;
                                updateSpreadsheetRow(sheet.id, row.id, newCells);
                              }}
                              disabled={isReadOnly}
                              className="w-full h-full min-h-[40px] border-0 rounded-none bg-transparent focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-primary px-4 py-1 disabled:opacity-100 disabled:cursor-default"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                    {!isReadOnly && (
                      <tr>
                        <td className="px-4 py-2 text-center text-muted-foreground border-r border-border/50 text-xs bg-muted/5">
                          +
                        </td>
                        <td colSpan={sheet.columns.length} className="p-0">
                          <Button 
                            variant="ghost" 
                            className="w-full rounded-none justify-start text-muted-foreground h-10 hover:text-primary hover:bg-primary/5"
                            onClick={() => updateSpreadsheetRow(sheet.id, '', Array(sheet.columns.length).fill(''))}
                          >
                            Click to add a new row
                          </Button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          );
        })}

        {spreadsheets.length === 0 && (
          <div className="text-center py-20 text-muted-foreground border-2 border-dashed rounded-xl">
            No spreadsheets created yet.
          </div>
        )}
      </div>
    </motion.div>
  );
}
