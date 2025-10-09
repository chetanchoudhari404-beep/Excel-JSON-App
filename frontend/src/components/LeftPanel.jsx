import React, { useState } from 'react'
import { Upload, FileText, FolderOpen } from 'lucide-react'
import { useTheme } from '../context/ThemeContext';

const LeftPanel = ({ excelFiles, onFileSelected, onFileUpload, toggleLeftPanel }) => {

    const { theme } = useTheme();

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            onFileUpload(file);
        }

        event.target.value = null;
    }

    return (
        <div className={`w-64 border-r ${toggleLeftPanel ? 'flex' : 'hidden'} flex-col p-3 overflow-y-auto ${theme === "dark"
            ? "bg-gray-900 text-white border-gray-700"
            : "bg-gray-100 text-gray-900 border-gray-300"
            }`}>
            <div className='flex flex-col gap-3'>

                <div className='rounded-lg overflow-hidden shadow-lg'>
                    <label
                        htmlFor="json-upload"
                        className={`${theme === 'dark' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'} block text-center p-3 cursor-pointer transition flex items-center justify-center font-semibold text-sm`}
                    >
                        <Upload className='w-4 h-4 mr-2' />
                        Upload New JSON
                    </label>
                    <input
                        id="json-upload"
                        type="file"
                        accept=".json"
                        className='hidden'
                        onChange={handleFileChange}
                    />
                </div>

                <div className={`rounded-lg shadow-inner flex-1 overflow-hidden ${theme === 'dark' ? "bg-gray-800 text-white"
                    : "bg-gray-200 text-black"}`}>
                    <h4 className={`p-3 font-semibold text-sm ${theme === 'dark' ? 'text-green-400 border-gray-600' : 'text-black border-gray-300'} border-b flex items-center`}>
                        <FolderOpen className='w-4 h-4 mr-2' />
                        Available Files
                    </h4>
                    <ul className='divide-y divide-gray-600'>
                        {excelFiles.length > 0 ? (
                            excelFiles.map((file, index) => (
                                <li
                                    key={index}
                                    className='p-3 cursor-pointer hover:bg-gray-600 transition truncate flex items-center text-sm'
                                    onClick={() => onFileSelected(file.path)}
                                >
                                    <FileText className={`w-4 h-4 mr-2 ${theme === 'dark' ? 'text-blue-400' : 'text-black'} flex-shrink-0`} />
                                    <span className='truncate'>{file.name}</span>
                                </li>
                            ))
                        ) : (
                            <li className='p-3 text-gray-400 text-sm italic'>
                                No files uploaded yet.
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    )
}

export default LeftPanel