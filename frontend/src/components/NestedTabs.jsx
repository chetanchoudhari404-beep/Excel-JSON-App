import React, { useState } from 'react';
import NestedDataTable from './NestedDataTable';

// Helper function definition for NestedTabs
const toTitleCase = (str) => {
    if (!str) return str;
    return str.split(/[\s_-]+/) 
        .map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(' ');
};

const NestedTabs = ({ data, headers, rowIndex, onAddNestedRow, onDeleteNestedRow, onCellEditNested }) => {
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
        <div className="px-4 py-2 bg-gray-900 flex flex-col shadow-xl"> 
            <div className="flex justify-start items-center border-b border-gray-700 mb-4">
                {headers.map((header) => (
                    <button
                        key={header}
                        className={`py-2 px-4 text-sm font-medium rounded transition ease-in-out ${activeTab === header
                            ? 'bg-gray-800 text-green-400 border-b-2 border-green-500 -mb-[1px]'
                            : 'text-gray-400 hover:text-green-300 hover:bg-gray-800 border-b-2 border-transparent'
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
                    nestedColumn={activeTab} 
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
