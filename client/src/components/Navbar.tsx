import React, { useEffect, useState } from 'react'
import { assets } from '../assets/assets';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { authClient } from '@/lib/auth-client';
import {UserButton} from '@daveyplate/better-auth-ui'
import api from '@/configs/exios';
import { toast } from 'sonner';

const Navbar = () => {

    const [menuOpen, setMenuOpen] = React.useState(false);
    const [credits, setCredits] = useState(0);

    const navigate = useNavigate();

    const { data : session} = authClient.useSession();

    const getCredits = async () => {
      try {
        const {data} = await api.get('/api/user/credits');
        setCredits(data.credits);
      } catch (error:any) {
        toast.error(error?.response?.data?.message || error.message || 'Failed to fetch credits');  
        console.error(error);
      }
    }

useEffect(() => {
  if(session?.user){
    getCredits()
  }
}, [session?.user]);
  

  return (
    <>
    <nav className="z-50 flex items-center justify-between w-full py-4 px-4 md:px-16 lg:px-24 xl:px-32 backdrop-blur border-b text-white border-slate-800">
        <Link to='/'>
             <img src={assets.logo} alt="logo" className='h-5 sm:h-7' />
        </Link>

        <div className="hidden md:flex items-center gap-8 transition duration-500">
          <Link to='/'>Home</Link>
          <Link to='/projects'>My Project</Link>
          <Link to='/community'>Community</Link>
          <Link to='/pricing'>Pricing</Link>
        </div>

        <div className="flex items-center gap-3">
          {!session?.user?(
            <button onClick={() => navigate('/auth/signin')} className="px-6 py-1.5 max-sm:text-sm bg-indigo-600 active:scale-95 hover:bg-indigo-700 transition rounded">
            Get started
          </button>
          ):(
            <>
            <button className='bg-white/10 px-5 py-1.5 max-sm:text-sm border text-gray-200 rounded-full'
            >Credits : <span className='text-indigo-300'>{credits}</span>
            </button>
            <UserButton size='icon' />

            </>
          )
        }
        
            
          <button className="md:hidden flex items-center justify-center p-2" onClick={() => setMenuOpen(!menuOpen)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>
    </nav>

    {/* Mobile Menu */}
    {menuOpen && (
      <div className="fixed inset-0 z-100 bg-black/60 text-white backdrop-blur flex flex-col items-center justify-center text-lg gap-8 md:hidden transition-transform duration-300">
        <Link to='/' onClick={() => setMenuOpen(false)}>Home</Link>
        <Link to='/projects' onClick={() => setMenuOpen(false)}>My Projects</Link>
        <Link to='/community' onClick={() => setMenuOpen(false)}>Community</Link>
        <Link to='/pricing' onClick={() => setMenuOpen(false)}>Pricing</Link>

        <button className="active:ring-3 active:ring-white aspect-square size-10 p-1 items-center justify-center bg-slate-100 hover:bg-slate-200 transition text-black rounded-md flex" onClick={() => setMenuOpen(false)} >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    )}

   <img src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/refs/heads/main/assets/hero/bg-gradient-2.png" className="absolute inset-0 -z-10 size-full opacity" alt="" />

    </>
  )
}

export default Navbar