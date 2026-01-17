import { Moon, Sun, Wifi, WifiOff, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAttendance } from '@/contexts/AttendanceContext';
import { useNavigate } from 'react-router-dom';

export function Header() {
  const { currentUser, isTeacher, isDarkMode, isOnline, toggleDarkMode, setCurrentUser, setIsTeacher } = useAttendance();
  const navigate = useNavigate();

  const handleLogout = () => {
    setCurrentUser(null);
    setIsTeacher(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary">
            <span className="text-lg font-bold text-primary-foreground">SA</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold">Smart Attendance</h1>
            <p className="text-xs text-muted-foreground">Face Recognition System</p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {/* Connection Status */}
          <Badge variant={isOnline ? 'success' : 'destructive'} className="hidden sm:flex gap-1">
            {isOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {isOnline ? 'Online' : 'Offline'}
          </Badge>

          {/* User Info */}
          {currentUser && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{currentUser.name}</span>
              <Badge variant="secondary" className="text-xs">
                {isTeacher ? 'Teacher' : currentUser.rollNo}
              </Badge>
            </div>
          )}

          {/* Dark Mode Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleDarkMode}
            className="rounded-full"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {/* Logout */}
          {currentUser && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="rounded-full text-destructive hover:text-destructive"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
