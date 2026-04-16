import { useState, useRef, useCallback, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  FileText, Image, FileSpreadsheet, Film, Music, Archive,
  File as FileIcon, Upload, Search, Download, Trash2, HardDrive, Plus, Folder, Eye
} from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { storeFile, deleteFileBlob, downloadFile, openFile, formatFileSize, getFileIcon } from '@/lib/fileDb';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';

function FileTypeIcon({ mimeType, className }: { mimeType: string; className?: string }) {
  const type = getFileIcon(mimeType);
  const cls = className ?? 'w-8 h-8';
  switch (type) {
    case 'image': return <Image className={`${cls} text-green-500`} />;
    case 'pdf': return <FileText className={`${cls} text-red-500`} />;
    case 'doc': return <FileText className={`${cls} text-blue-500`} />;
    case 'sheet': return <FileSpreadsheet className={`${cls} text-emerald-500`} />;
    case 'ppt': return <FileText className={`${cls} text-orange-500`} />;
    case 'video': return <Film className={`${cls} text-purple-500`} />;
    case 'audio': return <Music className={`${cls} text-pink-500`} />;
    case 'archive': return <Archive className={`${cls} text-yellow-500`} />;
    default: return <FileIcon className={`${cls} text-muted-foreground`} />;
  }
}

export default function Files() {
  const { files, fileCategories, users, currentUser, uploadFile, deleteFile, addFileCategory } = useApp();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [uploadCategory, setUploadCategory] = useState('');
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounter = useRef(0);

  useEffect(() => {
    if (fileCategories.length > 0 && !uploadCategory) {
      setUploadCategory(fileCategories[0]);
    }
  }, [fileCategories]);

  const filteredFiles = files.filter(f =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (activeCategory === 'All' || f.category === activeCategory)
  );

  const processFiles = useCallback(async (selectedFiles: File[], category: string) => {
    if (!currentUser || selectedFiles.length === 0) return;
    setUploading(true);
    let successCount = 0;

    for (const file of selectedFiles) {
      try {
        const id = `file_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        await storeFile(id, file);
        uploadFile({
          id,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          category,
          uploadedBy: currentUser.id,
          size: formatFileSize(file.size),
        });
        successCount++;
      } catch {
        toast({ variant: 'destructive', title: `Failed to upload ${file.name}` });
      }
    }

    setUploading(false);
    setPendingFiles([]);
    setIsConfirmOpen(false);
    if (successCount > 0) {
      toast({ title: `${successCount} file${successCount > 1 ? 's' : ''} uploaded successfully` });
    }
  }, [currentUser, uploadFile, toast]);

  const handleFilesSelected = (files: File[]) => {
    if (files.length === 0) return;
    setPendingFiles(files);
    setIsConfirmOpen(true);
  };

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) setIsDragging(false);
  };
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setIsDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) handleFilesSelected(dropped);
  };

  const handleDelete = async (id: string) => {
    await deleteFileBlob(id).catch(() => {});
    deleteFile(id);
    toast({ title: 'File deleted' });
  };

  const handleDownload = async (id: string, name: string) => {
    const ok = await downloadFile(id, name);
    if (!ok) toast({ variant: 'destructive', title: 'File not found', description: 'This file may have been cleared from your browser storage.' });
  };

  const handleOpen = async (id: string) => {
    const ok = await openFile(id);
    if (!ok) toast({ variant: 'destructive', title: 'File not found', description: 'This file may have been cleared from your browser storage.' });
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategory.trim()) {
      addFileCategory(newCategory.trim());
      setNewCategory('');
      setIsCategoryOpen(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="space-y-6 flex flex-col h-full"
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {/* Global drag overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-primary/10 border-4 border-dashed border-primary rounded-2xl flex flex-col items-center justify-center pointer-events-none">
          <Upload className="w-16 h-16 text-primary mb-4 animate-bounce" />
          <p className="text-2xl font-bold text-primary">Drop files to upload</p>
          <p className="text-muted-foreground mt-2">Release to add to File Library</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">File Library</h1>
          <p className="text-muted-foreground">Shared resources and project assets.</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search files..." className="pl-9" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={e => {
              const selected = Array.from(e.target.files || []);
              if (selected.length) handleFilesSelected(selected);
              e.target.value = '';
            }}
          />
          <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
            <Upload className="w-4 h-4 mr-2" /> {uploading ? 'Uploading...' : 'Upload'}
          </Button>
        </div>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        {/* Categories Sidebar */}
        <div className="w-48 flex-col gap-1 hidden md:flex flex-shrink-0">
          <div className="font-semibold text-xs mb-2 text-muted-foreground px-3 uppercase tracking-wider">Categories</div>
          <button
            onClick={() => setActiveCategory('All')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${activeCategory === 'All' ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted'}`}
          >
            <Folder className="w-4 h-4" /> All Files
            <span className="ml-auto text-xs text-muted-foreground">{files.length}</span>
          </button>
          {fileCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${activeCategory === cat ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted'}`}
            >
              <Folder className="w-4 h-4" /> {cat}
              <span className="ml-auto text-xs text-muted-foreground">{files.filter(f => f.category === cat).length}</span>
            </button>
          ))}

          <Dialog open={isCategoryOpen} onOpenChange={setIsCategoryOpen}>
            <button
              onClick={() => setIsCategoryOpen(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground mt-2 border border-dashed hover:border-primary/50 transition-colors"
            >
              <Plus className="w-4 h-4" /> New Category
            </button>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Category</DialogTitle></DialogHeader>
              <form onSubmit={handleAddCategory} className="space-y-4">
                <Input required value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="Category name" autoFocus />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsCategoryOpen(false)}>Cancel</Button>
                  <Button type="submit">Add</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Files Grid */}
        <div className="flex-1 overflow-y-auto pb-6 min-w-0">
          {filteredFiles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredFiles.map(file => {
                const uploader = users.find(u => u.id === file.uploadedBy);
                const canDelete = currentUser?.role === 'captain' || file.uploadedBy === currentUser?.id;
                return (
                  <Card key={file.id} className="group overflow-hidden border-border/50 bg-card hover:shadow-md transition-shadow">
                    <CardContent className="p-0">
                      <div className="h-24 bg-muted/30 flex items-center justify-center border-b border-border/50 relative">
                        <FileTypeIcon mimeType={file.mimeType} />
                        <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full" title="Open" onClick={() => handleOpen(file.id)}>
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <Button size="icon" variant="secondary" className="h-8 w-8 rounded-full" title="Download" onClick={() => handleDownload(file.id, file.name)}>
                            <Download className="w-3.5 h-3.5" />
                          </Button>
                          {canDelete && (
                            <Button size="icon" variant="destructive" className="h-8 w-8 rounded-full" title="Delete" onClick={() => handleDelete(file.id)}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="p-3 space-y-2">
                        <div>
                          <h3 className="font-medium text-sm truncate" title={file.name}>{file.name}</h3>
                          <p className="text-xs text-muted-foreground">{file.size} • {file.category}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-border/50">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-5 w-5"><AvatarFallback className="text-[9px]">{uploader?.initials}</AvatarFallback></Avatar>
                            <span className="text-[10px] text-muted-foreground">{format(new Date(file.uploadedAt), 'MMM d')}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center py-20 text-center bg-muted/10 rounded-2xl border-2 border-dashed border-border/50 h-full cursor-pointer hover:border-primary/30 hover:bg-primary/5 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-14 h-14 text-muted-foreground mb-4 opacity-40" />
              <h3 className="font-semibold text-lg">No files yet</h3>
              <p className="text-muted-foreground text-sm mt-1">Drag & drop files here, or click to browse</p>
            </div>
          )}
        </div>
      </div>

      {/* Category + confirm upload dialog */}
      <Dialog open={isConfirmOpen} onOpenChange={open => { if (!open && !uploading) { setIsConfirmOpen(false); setPendingFiles([]); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Upload {pendingFiles.length} File{pendingFiles.length > 1 ? 's' : ''}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="max-h-40 overflow-y-auto space-y-1 bg-muted/30 rounded-lg p-3">
              {pendingFiles.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <FileTypeIcon mimeType={f.type} className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate flex-1">{f.name}</span>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{formatFileSize(f.size)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label>Upload to Category</Label>
              <Select value={uploadCategory} onValueChange={setUploadCategory}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {fileCategories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsConfirmOpen(false); setPendingFiles([]); }} disabled={uploading}>Cancel</Button>
            <Button onClick={() => processFiles(pendingFiles, uploadCategory)} disabled={!uploadCategory || uploading}>
              {uploading ? 'Uploading...' : `Upload ${pendingFiles.length > 1 ? `${pendingFiles.length} Files` : 'File'}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
