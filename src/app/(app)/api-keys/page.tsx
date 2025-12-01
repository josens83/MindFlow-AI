'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  Key,
  Plus,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { formatDate, copyToClipboard } from '@/lib/utils';

interface ApiKey {
  id: string;
  keyPrefix: string;
  name: string;
  permissions: string[];
  lastUsedAt: string | null;
  createdAt: string;
  isActive: boolean;
}

export default function ApiKeysPage() {
  const { data: session } = useSession();
  const { addToast } = useToast();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const tier = session?.user?.tier || 'FREE';

  useEffect(() => {
    fetchKeys();
  }, []);

  const fetchKeys = async () => {
    try {
      const response = await fetch('/api/keys');
      if (response.ok) {
        const data = await response.json();
        setKeys(data);
      }
    } catch (error) {
      console.error('Failed to fetch API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const createKey = async () => {
    try {
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newKeyName || 'Default Key' }),
      });

      if (response.ok) {
        const data = await response.json();
        setCreatedKey(data.key);
        setNewKeyName('');
        fetchKeys();
      } else {
        const error = await response.json();
        addToast({
          title: 'Error',
          description: error.error || 'Failed to create API key',
          variant: 'error',
        });
      }
    } catch (error) {
      console.error('Failed to create API key:', error);
    }
  };

  const deleteKey = async (id: string) => {
    if (!confirm('Are you sure you want to delete this API key?')) return;

    try {
      const response = await fetch(`/api/keys?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setKeys(keys.filter((k) => k.id !== id));
        addToast({
          title: 'Success',
          description: 'API key deleted',
          variant: 'success',
        });
      }
    } catch (error) {
      console.error('Failed to delete API key:', error);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  if (tier === 'FREE') {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Key className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>API Access</CardTitle>
            <CardDescription>
              Upgrade to Pro to get API access and build your own applications.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button variant="gradient" onClick={() => window.location.href = '/pricing'}>
              Upgrade to Pro
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">API Keys</h1>
            <p className="text-muted">
              Manage your API keys for programmatic access.
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Key
          </Button>
        </div>

        {/* API Documentation Link */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">API Documentation</h3>
                <p className="text-sm text-muted">
                  OpenAI-compatible API. Use your favorite SDK.
                </p>
              </div>
              <code className="text-sm bg-surface px-3 py-1 rounded">
                POST /v1/chat/completions
              </code>
            </div>
          </CardContent>
        </Card>

        {/* Keys List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-20 skeleton rounded-lg" />
            ))}
          </div>
        ) : keys.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Key className="h-12 w-12 mx-auto mb-4 text-muted" />
              <p className="text-muted">No API keys yet</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setShowCreateModal(true)}
              >
                Create your first key
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {keys.map((key) => (
              <Card key={key.id}>
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-surface flex items-center justify-center">
                        <Key className="h-5 w-5 text-muted" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{key.name}</p>
                          <Badge variant={key.isActive ? 'success' : 'secondary'}>
                            {key.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted font-mono">
                          {key.keyPrefix}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted">
                        {key.lastUsedAt
                          ? `Last used ${formatDate(key.lastUsedAt)}`
                          : 'Never used'}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => deleteKey(key.id)}
                      >
                        <Trash2 className="h-4 w-4 text-error" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Usage Section */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">Quick Start</h2>
          <Card>
            <CardContent className="py-4">
              <pre className="text-sm overflow-x-auto">
                <code>{`curl https://api.mindflow.ai/v1/chat/completions \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "gpt-4",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'`}</code>
              </pre>
            </CardContent>
          </Card>
        </div>

        {/* Create Modal */}
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create API Key</DialogTitle>
              <DialogDescription>
                Give your key a name to help you remember what it&apos;s for.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Input
                placeholder="Key name (e.g., Production App)"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </Button>
              <Button onClick={createKey}>Create Key</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Created Key Modal */}
        <Dialog open={!!createdKey} onOpenChange={() => setCreatedKey(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>API Key Created</DialogTitle>
              <DialogDescription>
                <AlertCircle className="h-4 w-4 inline mr-1 text-warning" />
                Copy your key now. You won&apos;t be able to see it again.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <div className="flex items-center gap-2">
                <Input value={createdKey || ''} readOnly className="font-mono" />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleCopy(createdKey || '', 'new')}
                >
                  {copiedId === 'new' ? (
                    <Check className="h-4 w-4 text-success" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => setCreatedKey(null)}>Done</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
