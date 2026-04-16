import { useState, useRef, useCallback } from 'react';
import { useApp } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Award, Upload, Check, X, FileText, Eye, CloudUpload } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { storeFile, openFile, formatFileSize } from '@/lib/fileDb';
import { useToast } from '@/hooks/use-toast';

export default function Certificates() {
  const { certificates, users, currentUser, uploadCertificate, reviewCertificate } = useApp();
  const { toast } = useToast();
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [selectedCertId, setSelectedCertId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isStrategist = currentUser?.role === 'strategist';

  const visibleCertificates = certificates.filter(c => {
    if (c.status === 'approved') return true;
    if (isStrategist) return true;
    return c.userId === currentUser?.id;
  }).sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

  const handleFileSelect = useCallback((file: File) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast({ variant: 'destructive', title: 'Invalid file type', description: 'Only PDF and image files are accepted.' });
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast({ variant: 'destructive', title: 'File too large', description: 'Maximum file size is 20 MB.' });
      return;
    }
    setSelectedFile(file);
    if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ''));
  }, [title, toast]);

  const onDragEnter = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !currentUser || !selectedFile) return;
    setUploading(true);
    try {
      const id = `cert_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      await storeFile(id, selectedFile);
      uploadCertificate({
        id,
        userId: currentUser.id,
        title,
        description,
        fileName: selectedFile.name,
        mimeType: selectedFile.type,
      });
      setIsUploadOpen(false);
      setTitle('');
      setDescription('');
      setSelectedFile(null);
      toast({ title: 'Certificate submitted for review' });
    } catch {
      toast({ variant: 'destructive', title: 'Upload failed', description: 'Please try again.' });
    }
    setUploading(false);
  };

  const handleReview = (status: 'approved' | 'rejected') => {
    if (!selectedCertId) return;
    reviewCertificate(selectedCertId, status, reviewComment);
    setIsReviewOpen(false);
    setReviewComment('');
    setSelectedCertId(null);
  };

  const handleViewCert = async (id: string) => {
    const ok = await openFile(id);
    if (!ok) toast({ variant: 'destructive', title: 'File not available', description: 'The file may have been cleared from browser storage.' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <Badge className="bg-green-500 hover:bg-green-600">Approved</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      case 'pending': return <Badge variant="outline" className="text-orange-500 border-orange-200">Pending Review</Badge>;
      default: return null;
    }
  };

  const closeUploadDialog = () => {
    if (uploading) return;
    setIsUploadOpen(false);
    setTitle('');
    setDescription('');
    setSelectedFile(null);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">Certificates</h1>
          <p className="text-muted-foreground">Upload and manage skill certifications.</p>
        </div>
        <Button onClick={() => setIsUploadOpen(true)}>
          <Upload className="w-4 h-4 mr-2" /> Upload Certificate
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleCertificates.map(cert => {
          const user = users.find(u => u.id === cert.userId);
          const reviewer = users.find(u => u.id === cert.reviewedBy);
          return (
            <Card key={cert.id} className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  {getStatusBadge(cert.status)}
                  <Award className={`w-5 h-5 ${cert.status === 'approved' ? 'text-green-500' : 'text-muted-foreground'}`} />
                </div>
                <CardTitle className="text-lg">{cert.title}</CardTitle>
                <CardDescription className="line-clamp-2">{cert.description || 'No description provided.'}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 pb-4 space-y-4">
                <button
                  onClick={() => handleViewCert(cert.id)}
                  className="w-full bg-muted/50 p-3 rounded-lg flex items-center gap-3 hover:bg-muted transition-colors group text-left"
                >
                  <FileText className="w-8 h-8 text-red-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{cert.fileName}</p>
                    <p className="text-xs text-muted-foreground">Click to view</p>
                  </div>
                  <Eye className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
                </button>

                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6"><AvatarFallback className="text-[10px]">{user?.initials}</AvatarFallback></Avatar>
                  <span className="text-sm text-muted-foreground">
                    {user?.name} · {format(new Date(cert.uploadedAt), 'MMM d, yyyy')}
                  </span>
                </div>

                {cert.status !== 'pending' && cert.reviewedAt && (
                  <div className="pt-3 border-t border-border/50">
                    <p className="text-xs text-muted-foreground">Reviewed by {reviewer?.name}</p>
                    {cert.comment && (
                      <p className="text-sm mt-1 p-2 bg-muted rounded-md italic">"{cert.comment}"</p>
                    )}
                  </div>
                )}
              </CardContent>

              {isStrategist && cert.status === 'pending' && (
                <div className="p-4 border-t border-border/50 bg-muted/20 flex gap-2">
                  <Button className="w-full" onClick={() => { setSelectedCertId(cert.id); setIsReviewOpen(true); }}>
                    Review Certificate
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
        {visibleCertificates.length === 0 && (
          <div className="col-span-full py-16 text-center text-muted-foreground border-2 border-dashed rounded-xl">
            <Award className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium">No certificates yet</p>
            <p className="text-sm">Upload your first certificate to get started.</p>
          </div>
        )}
      </div>

      {/* Upload Dialog */}
      <Dialog open={isUploadOpen} onOpenChange={open => { if (!open) closeUploadDialog(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Certificate</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-4">
            {/* Drag and drop zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragEnter={onDragEnter}
              onDragLeave={onDragLeave}
              onDragOver={onDragOver}
              onDrop={onDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                  e.target.value = '';
                }}
              />
              {selectedFile ? (
                <div className="flex items-center gap-3 justify-center">
                  <FileText className="w-8 h-8 text-red-400 flex-shrink-0" />
                  <div className="text-left">
                    <p className="font-medium text-sm">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); setSelectedFile(null); }}
                    className="ml-2 text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <CloudUpload className={`w-10 h-10 mx-auto mb-2 ${isDragging ? 'text-primary animate-bounce' : 'text-muted-foreground opacity-50'}`} />
                  <p className="text-sm font-medium">{isDragging ? 'Drop your file here' : 'Drag & drop or click to browse'}</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG · Max 20 MB</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Certificate Title *</Label>
              <Input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., React Masterclass" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Briefly describe what this certificate covers" rows={2} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeUploadDialog} disabled={uploading}>Cancel</Button>
              <Button type="submit" disabled={!selectedFile || !title || uploading}>
                {uploading ? 'Uploading...' : 'Submit for Review'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Review Certificate</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Feedback (Optional)</Label>
              <Textarea value={reviewComment} onChange={e => setReviewComment(e.target.value)} placeholder="Add feedback or reason for rejection" rows={3} />
            </div>
          </div>
          <DialogFooter className="flex justify-between w-full sm:justify-between">
            <Button variant="destructive" onClick={() => handleReview('rejected')}>
              <X className="w-4 h-4 mr-2" /> Reject
            </Button>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => handleReview('approved')}>
              <Check className="w-4 h-4 mr-2" /> Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
