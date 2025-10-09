import React, { useState } from 'react';
import NestedDataTable from './NestedDataTable';
import { useTheme } from '../context/ThemeContext';

// Helper function definition for NestedTabs
const toTitleCase = (str) => {
    if (!str) return str;
    return str.split(/[\s_-]+/) 
        .map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(' ');
};

const NestedTabs = ({ data, headers, rowIndex, nestedColumn, onAddNestedRow, onDeleteNestedRow, onCellEditNested }) => {

    const { theme } = useTheme();
    // Initialize active tab to the first header, if available
    const [activeTab, setActiveTab] = useState(headers.length > 0 ? headers[0] : null);
    
    // Logic to determine if CRUD should be disabled
    const isTestCasesTab = activeTab === 'testCases'; 

    if (!headers || headers.length === 0 || !data) {
        return (
            <div className="p-4 bg-gray-850 text-gray-400 text-sm">
                No nested data available.
            </div>
        );
    }

    let nestedData = data[activeTab];
    let nestedHeaders = [];

    if (Array.isArray(nestedData) && nestedData.length > 0) {
        // Case 1: Array of Objects
        nestedHeaders = Object.keys(nestedData[0]);
    } else if (typeof nestedData === 'object' && nestedData !== null) {
        // Case 2: Single Object (Non-array)
        nestedHeaders = Object.keys(nestedData);
    }

    return (
        <div className="px-4 py-2 flex flex-col shadow-xl"> 
            <div className={`flex justify-start items-center border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} mb-4`}>
                {headers.map((header) => (
                    <button
                        key={header}
                        className={`py-2 px-4 text-sm font-medium rounded transition ease-in-out ${activeTab === header
                            ? theme === 'dark' ? 'bg-gray-800 text-green-400 border-b-2 border-green-500 -mb-[1px]' : 'bg-gray-200  border-b-3 border-blue-500'
                            : theme === 'dark' ? 'text-gray-400 hover:text-green-300 hover:bg-gray-800 border-b-2 border-transparent' : 'hover:bg-gray-300 border-b-3 border-transparent'
                            }`}
                        onClick={() => setActiveTab(header)}
                    >
                        {toTitleCase(header)}
                    </button>
                ))}
            </div>

            {activeTab && (
                <NestedDataTable
                    data={data[activeTab]}
                    headers={nestedHeaders}
                    rowIndex={rowIndex}
                    nestedColumn={nestedColumn ? `${nestedColumn}.${activeTab}`: activeTab} 
                    onAddNestedRow={onAddNestedRow}
                    onDeleteNestedRow={onDeleteNestedRow}
                    onCellEditNested={onCellEditNested}
                    // Pass the prop to disable CRUD operations for 'testCases' tab
                    isCrudDisabled={isTestCasesTab}
                />
            )}
        </div>
    );
};

export default NestedTabs;
