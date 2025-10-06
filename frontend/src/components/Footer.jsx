import React from 'react'
import { Code, ChevronsRight } from 'lucide-react';

const Footer = ({ setToggleLeftPanel, toggleLeftPanel }) => {

  const handleToggle = () => {
    setToggleLeftPanel(!toggleLeftPanel);
  }

  return (
    <div className='h-8 bg-gray-800 border-t border-gray-700 flex items-center justify-between px-6'>
      <button onClick={handleToggle}><ChevronsRight className={`${!toggleLeftPanel ? 'rotate-180' : '' } transition duration-400`} /></button>
      <div className='text-sm flex items-center'>
      <Code className='w-3 h-3 mr-1' />
      <p>Json App 2025</p>
    </div>
    </div>
  )
}

export default Footer