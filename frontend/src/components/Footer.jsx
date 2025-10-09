import React from 'react'
import { Copyright, ChevronsRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Footer = ({ setToggleLeftPanel, toggleLeftPanel }) => {

  const { theme } = useTheme();

  const handleToggle = () => {
    setToggleLeftPanel(!toggleLeftPanel);
  }

  return (
    <div className={`h-8 border-t flex items-center justify-between px-6 ${theme === "dark"
      ? "bg-gray-800 text-white border-gray-700"
      : "bg-gray-100 text-gray-900 border-gray-300"}`}>
      <button onClick={handleToggle}><ChevronsRight className={`${!toggleLeftPanel ? 'rotate-180' : ''} transition duration-400`} /></button>
      <div className='text-sm flex items-center gap-1'>
        <Copyright className='w-4' />
        <p>Json App 2025</p>
      </div>
    </div>
  )
}

export default Footer