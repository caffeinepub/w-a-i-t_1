import { useGetCallerUserProfile } from '../../hooks/useQueries';
import LoginButton from '../auth/LoginButton';
import { Building2 } from 'lucide-react';
import { BRANDING } from '../../config/branding';

export default function DashboardHeader() {
  const { data: userProfile } = useGetCallerUserProfile();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 lg:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img 
            src={BRANDING.logo.mark}
            alt={BRANDING.logo.alt}
            className="h-10 w-auto object-contain shrink-0"
          />
          {userProfile && (
            <div className="flex items-center gap-2 text-sm">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{userProfile.hospitalName}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-4 text-sm text-muted-foreground">
            <a href="tel:9360626025" className="hover:text-foreground transition-colors">
              Help: 9360626025
            </a>
            <a href="tel:6383047033" className="hover:text-foreground transition-colors">
              Reception: 6383047033
            </a>
          </div>
          <LoginButton />
        </div>
      </div>
    </header>
  );
}
