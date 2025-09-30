'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
// adjust the path if needed

export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Try to get user info from localStorage (set it during login)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <nav className="bg-gray-800 text-white p-4 flex justify-between items-center">
      <Link href="/">
        <span className="font-bold text-xl cursor-pointer">InternshipApp</span>
      </Link>
<div className="space-x-4">
  
        {user ? (
          <>
            <span>Welcome, {user.name}</span>
            <Link href="/dashboard" className={pathname.startsWith('/dashboard') ? 'underline' : ''}> Dashboard</Link>
            {/* Add logout link/button here if you want */}
          </>
        ) : (
          <>
           <Link href="/" className={pathname === '/' ? 'underline' : ''}>Home</Link>
          <Link href="/dashboard/applications" className={pathname === '/Applications' ? 'underline' : ''}>Apply</Link>
          <Link href="/dashboard/interviews" className={pathname === '/interviews' ? 'underline' : ''}>Manage Applications</Link>
           <Link href="/assessments/assign?applicationId=${app.id}" className={pathname === '/assign' ? 'underline' : ''}></Link>
          <Link href="/dashboard/certificates" className={pathname === '/certificates' ? 'underline' : ''}></Link>
      
          </>
        )}
      </div>
    

      <div className="space-x-4">
        {user ? (
           <>
            <span>Welcome, {user.name}</span>
            <Link href="/dashboard" className={pathname.startsWith('/dashboard') ? 'underline' : ''}> Dashboard</Link>
            {/* Add logout link/button here if you want */}
          </>
        ) : (
          <>
            <Link href="/register" className={pathname === '/register' ? 'underline' : ''}>Register</Link>
            <Link href="/login" className={pathname === '/login' ? 'underline' : ''}>Login</Link>
          </>
        )}
      </div>
    </nav>
  );
}
