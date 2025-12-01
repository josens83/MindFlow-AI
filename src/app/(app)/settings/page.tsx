'use client';

import { useSession } from 'next-auth/react';
import { Moon, Sun, Monitor, Type, Keyboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useUserStore } from '@/stores/user';
import { getInitials } from '@/lib/utils';

export default function SettingsPage() {
  const { data: session } = useSession();
  const {
    theme,
    setTheme,
    fontSize,
    setFontSize,
    sendOnEnter,
    setSendOnEnter,
    showCodeLineNumbers,
    setShowCodeLineNumbers,
  } = useUserStore();

  const user = session?.user;

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted">Manage your account and preferences.</p>
        </div>

        {/* Profile Section */}
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user?.image || ''} />
                <AvatarFallback className="text-lg">
                  {getInitials(user?.name || user?.email || 'U')}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-lg">{user?.name || 'User'}</p>
                <p className="text-muted">{user?.email}</p>
                <Badge
                  variant={user?.tier === 'PRO' ? 'pro' : 'secondary'}
                  className="mt-2"
                >
                  {user?.tier || 'FREE'} Plan
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize how MindFlow looks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Theme */}
            <div>
              <label className="text-sm font-medium mb-3 block">Theme</label>
              <div className="flex gap-2">
                <Button
                  variant={theme === 'light' ? 'default' : 'outline'}
                  onClick={() => setTheme('light')}
                  className="flex-1 gap-2"
                >
                  <Sun className="h-4 w-4" />
                  Light
                </Button>
                <Button
                  variant={theme === 'dark' ? 'default' : 'outline'}
                  onClick={() => setTheme('dark')}
                  className="flex-1 gap-2"
                >
                  <Moon className="h-4 w-4" />
                  Dark
                </Button>
                <Button
                  variant={theme === 'system' ? 'default' : 'outline'}
                  onClick={() => setTheme('system')}
                  className="flex-1 gap-2"
                >
                  <Monitor className="h-4 w-4" />
                  System
                </Button>
              </div>
            </div>

            {/* Font Size */}
            <div>
              <label className="text-sm font-medium mb-3 block">Font Size</label>
              <div className="flex gap-2">
                <Button
                  variant={fontSize === 'small' ? 'default' : 'outline'}
                  onClick={() => setFontSize('small')}
                  className="flex-1"
                >
                  <Type className="h-3 w-3" />
                </Button>
                <Button
                  variant={fontSize === 'medium' ? 'default' : 'outline'}
                  onClick={() => setFontSize('medium')}
                  className="flex-1"
                >
                  <Type className="h-4 w-4" />
                </Button>
                <Button
                  variant={fontSize === 'large' ? 'default' : 'outline'}
                  onClick={() => setFontSize('large')}
                  className="flex-1"
                >
                  <Type className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chat Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Chat</CardTitle>
            <CardDescription>Configure chat behavior</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Send on Enter</p>
                <p className="text-sm text-muted">
                  Press Enter to send messages (Shift+Enter for new line)
                </p>
              </div>
              <Switch
                checked={sendOnEnter}
                onCheckedChange={setSendOnEnter}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Code Line Numbers</p>
                <p className="text-sm text-muted">
                  Show line numbers in code blocks
                </p>
              </div>
              <Switch
                checked={showCodeLineNumbers}
                onCheckedChange={setShowCodeLineNumbers}
              />
            </div>
          </CardContent>
        </Card>

        {/* Keyboard Shortcuts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Keyboard className="h-5 w-5" />
              Keyboard Shortcuts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <ShortcutItem keys={['Cmd', 'K']} description="New chat" />
              <ShortcutItem keys={['Cmd', 'Enter']} description="Send message" />
              <ShortcutItem keys={['Esc']} description="Stop generation" />
              <ShortcutItem keys={['Cmd', '/']} description="Focus chat input" />
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-error/50">
          <CardHeader>
            <CardTitle className="text-error">Danger Zone</CardTitle>
            <CardDescription>Irreversible actions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Delete All Conversations</p>
                <p className="text-sm text-muted">
                  Permanently delete all your chat history
                </p>
              </div>
              <Button variant="destructive" size="sm">
                Delete All
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Delete Account</p>
                <p className="text-sm text-muted">
                  Permanently delete your account and all data
                </p>
              </div>
              <Button variant="destructive" size="sm">
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ShortcutItem({ keys, description }: { keys: string[]; description: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted">{description}</span>
      <div className="flex items-center gap-1">
        {keys.map((key, index) => (
          <span key={index}>
            <kbd className="px-2 py-1 bg-surface rounded text-xs font-mono">
              {key}
            </kbd>
            {index < keys.length - 1 && <span className="mx-1 text-muted">+</span>}
          </span>
        ))}
      </div>
    </div>
  );
}
