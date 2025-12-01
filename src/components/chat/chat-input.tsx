'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Paperclip, Mic, Send, X, StopCircle, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string, attachments?: File[]) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
}

export function ChatInput({ onSend, onStop, isStreaming, disabled }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [message]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K for new chat (handled by parent)
      // Esc to stop generation
      if (e.key === 'Escape' && isStreaming) {
        onStop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStreaming, onStop]);

  const handleSubmit = useCallback(() => {
    if (isStreaming) {
      onStop();
      return;
    }

    if (!message.trim() && attachments.length === 0) return;

    onSend(message, attachments.length > 0 ? attachments : undefined);
    setMessage('');
    setAttachments([]);

    // Focus back on textarea
    setTimeout(() => textareaRef.current?.focus(), 0);
  }, [message, attachments, isStreaming, onSend, onStop]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachments((prev) => [...prev, ...files]);
    e.target.value = '';
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter((file) => file.type.startsWith('image/'));
    setAttachments((prev) => [...prev, ...imageFiles]);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div
      className={cn(
        'border-t border-border bg-background p-4',
        isDragOver && 'ring-2 ring-primary ring-inset'
      )}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <div className="max-w-3xl mx-auto">
        {/* Attachments Preview */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {attachments.map((file, index) => (
              <div
                key={index}
                className="relative group bg-surface rounded-lg p-2 flex items-center gap-2"
              >
                {file.type.startsWith('image/') ? (
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="h-12 w-12 object-cover rounded"
                  />
                ) : (
                  <div className="h-12 w-12 bg-surface-hover rounded flex items-center justify-center">
                    <Paperclip className="h-5 w-5 text-muted" />
                  </div>
                )}
                <span className="text-sm truncate max-w-[100px]">{file.name}</span>
                <button
                  onClick={() => removeAttachment(index)}
                  className="absolute -top-1 -right-1 h-5 w-5 bg-error rounded-full flex items-center justify-center"
                >
                  <X className="h-3 w-3 text-white" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="flex items-end gap-2">
          <div className="flex gap-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
            >
              <ImageIcon className="h-5 w-5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled}
              className="hidden sm:flex"
            >
              <Mic className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message... (Cmd+Enter to send)"
              disabled={disabled}
              className="min-h-[44px] max-h-[200px] pr-12 resize-none"
              rows={1}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={disabled || (!message.trim() && attachments.length === 0 && !isStreaming)}
            size="icon"
            className={cn(
              isStreaming && 'bg-error hover:bg-red-600'
            )}
          >
            {isStreaming ? (
              <StopCircle className="h-5 w-5" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>

        {/* Keyboard hints */}
        <div className="flex justify-center mt-2 text-xs text-muted gap-4">
          <span>
            <kbd className="px-1.5 py-0.5 bg-surface rounded text-[10px]">Cmd</kbd>
            {' + '}
            <kbd className="px-1.5 py-0.5 bg-surface rounded text-[10px]">Enter</kbd>
            {' to send'}
          </span>
          {isStreaming && (
            <span>
              <kbd className="px-1.5 py-0.5 bg-surface rounded text-[10px]">Esc</kbd>
              {' to stop'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
