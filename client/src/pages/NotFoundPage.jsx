import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { BrandLogo } from '../components/ui/BrandLogo';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-[#0B1020] flex flex-col items-center justify-center px-4 text-center">
      <div className="mb-6">
        <BrandLogo className="h-16 w-16" />
      </div>
      <h1 className="text-5xl font-extrabold text-[#F8FAFC] tracking-tight">404</h1>
      <h2 className="text-lg font-semibold text-slate-300 mt-2">Page Not Found</h2>
      <p className="text-xs text-[#94A3B8] max-w-sm mt-2 mb-8">
        The page you are looking for doesn't exist or has been moved to another route.
      </p>
      <div className="flex items-center gap-3">
        <Link to="/dashboard">
          <Button variant="primary" size="md">
            <Home className="h-4 w-4 mr-2" />
            Go to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
};
