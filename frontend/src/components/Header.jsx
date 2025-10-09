import React from 'react'
import { FileSpreadsheet, SunMedium, Moon, CircleUserRound } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Header = () => {
  const { theme, changeTheme } = useTheme();
  const toggleTheme = () => {
    changeTheme(theme === 'dark' ? 'light' : 'dark');
  };
  return (
    <div className={`h-12 border-b flex items-center justify-between px-4 shadow-md ${theme === "dark"
      ? "bg-gray-800 text-white border-gray-700"
      : "bg-gray-100 text-gray-900 border-gray-300"
      }`}>

      <div className='flex items-center gap-2'>
        <FileSpreadsheet />
        <h1 className='text-xl font-bold'>Json Manager App</h1>
      </div>

      <div className='flex items-center gap-2'>
        <button onClick={toggleTheme}>
          {theme === 'dark' ? <SunMedium /> : <Moon />}
        </button>
        <CircleUserRound />
      </div>

    </div>
  )
}

export default Header