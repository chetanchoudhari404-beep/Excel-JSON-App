import React, { useState } from 'react';
import { Plus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import NestedTabs from './NestedTabs'; // Import NestedTabs for recursion
import { useTheme } from '../context/ThemeContext';

// Helper function definition (Duplicated as provided in the original prompt structure)
const toTitleCase = (str) => {
    if (!str) return str;
    return str.split(/[\s_-]+/) 
        .map(word => 
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(' ');
};

// Define the column name you want to disable editing for
const READ_ONLY_COLUMNS = ['testCaseId', 'pageId']; 

const NestedDataTable = ({
    data,
    headers,
    rowIndex,
    nestedColumn,
    onAddNestedRow,
    onDeleteNestedRow,
    onCellEditNested,
    isCrudDisabled = false,
}) => {

    const { theme } = useTheme();

    const [editingCell, setEditingCell] = useState(null);
    const [expandedRows, setExpandedRows] = useState({});

    if (!data || (Array.isArray(data) && data.length === 0)) {
        return (
            <div className="p-4 text-gray-400 text-sm">
                No data for this sheet/tab.
            </div>
        );
    }

    const isArrayOfObjects = Array.isArray(data);
    const isSingleObject = !isArrayOfObjects && typeof data === 'object' && data !== null;

    // Headers that contain simple values (not array-of-objects)
    const visibleHeaders = headers.filter(header => {
        if (!isArrayOfObjects || data.length === 0) return true;
        const firstRowValue = data[0]?.[header];
        return !(Array.isArray(firstRowValue) && firstRowValue.every(item => typeof item === 'object'));
    });

    // Headers that contain nested array-of-objects data (for expansion)
    const nestedObjectHeaders = headers.filter(header => {
        if (!isArrayOfObjects || data.length === 0) return false;
        const firstRowValue = data[0]?.[header];
        return (Array.isArray(firstRowValue) && firstRowValue.every(item => typeof item === 'object'));
    });

    // Check if the current column is one of the read-only columns
    const isColumnReadOnly = (header) => READ_ONLY_COLUMNS.includes(header);

    const handleCellClick = (itemIndex, nestedHeader) => {
        if (isCrudDisabled || isColumnReadOnly(nestedHeader)) return;
        setEditingCell({ itemIndex, nestedHeader });
    };
    
    const handleInputChange = (e, itemIndex, nestedHeader) => {
        if (isCrudDisabled || isColumnReadOnly(nestedHeader)) return; 

        const newValue = e.target.value;
        onCellEditNested(rowIndex, nestedColumn, itemIndex, nestedHeader, newValue);
    };

    const handleInputKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.target.blur();
        }
    };

    const handleToggleExpand = (itemIndex) => {
        setExpandedRows(prev => ({
            ...prev,
            [itemIndex]: !prev[itemIndex]
        }));
    };

    // --- Single Object Edit Section ---
    if (isSingleObject) {
        return (
            <div className="p-4 bg-gray-900/50 rounded-lg border border-yellow-800 shadow-inner">
                <h4 className="text-md font-semibold text-yellow-400 mb-3 border-b border-yellow-800/50 pb-2">Edit Object: {toTitleCase(nestedColumn)}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.keys(data).map(header => {
                        const isDisabled = isCrudDisabled || isColumnReadOnly(header);
                        return (
                            <div key={header} className="flex flex-col">
                                <label className="text-xs font-medium text-gray-400 mb-1">{toTitleCase(header)}</label>
                                <input
                                    type="text"
                                    value={data[header] !== undefined && data[header] !== null ? String(data[header]) : ''}
                                    onChange={!isDisabled ? (e) => onCellEditNested(rowIndex, nestedColumn, -1, header, e.target.value) : undefined}
                                    disabled={isDisabled}
                                    className={`w-full bg-black text-white border rounded p-2 text-sm focus:ring-green-500 focus:border-green-500 transition ${isDisabled ? 'border-gray-700 opacity-50 cursor-not-allowed' : 'border-gray-600 hover:border-green-500/50'}`}
                                />
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    if (!isArrayOfObjects) {
        return <div className="p-4 text-gray-400 text-sm">No data for this nested field.</div>;
    }

    // --- Array of Objects Table Section ---
    return (
        <div className="overflow-x-auto max-h-[400px]"> {/* Added max-height for overflow context */}
            <table className="min-w-full text-xs table-auto border-collapse rounded">
                {/* STICKY HEADER FIX: Added 'sticky top-0 z-10' */}
                <thead className={`sticky top-0 ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'} z-10`}>
                    <tr>
                        {nestedObjectHeaders.length > 0 && <th className={`w-10 p-2 border ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-300 bg-gray-200'}`}></th>}
                        {visibleHeaders.map((header) => (
                            <th
                                key={header}
                                className={`p-2 border text-left font-medium ${theme === 'dark' ? 'text-green-400 border-gray-700' : 'text-black border-gray-300'}`}
                            >
                                {toTitleCase(header)}
                            </th>
                        ))}
                        {!isCrudDisabled && <th className={`p-2 border ${theme === 'dark' ? 'border-gray-700 bg-gray-800' : 'border-gray-300 bg-gray-200'} text-center text-red-400`}>Actions</th>}
                    </tr>
                </thead>
                <tbody>
                    {data.map((item, itemIndex) => (
                        <React.Fragment key={itemIndex}>
                            <tr className={`${theme === 'dark' ? 'hover:bg-gray-600/50' : 'hover:bg-gray-300'} transition`}>
                                {nestedObjectHeaders.length > 0 && (
                                    <td className={`w-10 p-0 text-center border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'}`}>
                                        <button
                                            onClick={() => handleToggleExpand(itemIndex)}
                                            className="p-1 rounded hover:bg-gray-700"
                                        >
                                            {expandedRows[itemIndex] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                        </button>
                                    </td>
                                )}
                                {visibleHeaders.map((header) => {
                                    const isCellReadOnly = isCrudDisabled || isColumnReadOnly(header); 

                                    return (
                                        <td
                                            key={header}
                                            className={`p-0 relative border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} transition ${isCellReadOnly ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                                            onClick={!isCellReadOnly ? () => handleCellClick(itemIndex, header) : undefined}
                                        >
                                            {editingCell?.itemIndex === itemIndex && editingCell?.nestedHeader === header && !isCellReadOnly ? (
                                                <input
                                                    type="text"
                                                    value={item[header] !== undefined && item[header] !== null ? String(item[header]) : ''}
                                                    onChange={(e) => handleInputChange(e, itemIndex, header)}
                                                    onBlur={() => setEditingCell(null)}
                                                    onKeyDown={handleInputKeyDown}
                                                    autoFocus
                                                    className="w-full h-full bg-black text-white border-none rounded-none focus:ring-0 focus:outline-none px-2 py-1"
                                                />
                                            ) : (
                                                <div
                                                    className={`px-2 py-1 overflow-hidden text-ellipsis whitespace-nowrap min-h-[28px] `}
                                                    title={item[header] !== undefined && item[header] !== null ? String(item[header]) : ''}
                                                >
                                                    {item[header] !== undefined && item[header] !== null ? String(item[header]) : ''}
                                                </div>
                                            )}
                                        </td>
                                    );
                                })}
                                {!isCrudDisabled && (
                                    <td className={`p-1 text-center border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'}`}>
                                        <button
                                            onClick={() => onDeleteNestedRow(rowIndex, nestedColumn, itemIndex)}
                                            className='text-red-500 hover:text-red-400 transition flex items-center justify-center mx-auto p-1 rounded hover:bg-red-900/50'
                                        >
                                            <Trash2 className='w-3 h-3' />
                                        </button>
                                    </td>
                                )}
                            </tr>
                            {expandedRows[itemIndex] && nestedObjectHeaders.length > 0 && (
                                <tr key={`${itemIndex}-nested-data`}>
                                    <td colSpan={headers.length + (isCrudDisabled ? 1 : 2)} className="p-0"> 
                                        <div className="px-4 py-2">
                                            {nestedObjectHeaders.map(nestedHeader => {
                                                const newFullPathSegment = `${nestedColumn}[${itemIndex}]`;
                                                return (
                                                    <div key={nestedHeader}>
                                                        <NestedTabs
                                                            data={item}
                                                            headers={[nestedHeader]}
                                                            rowIndex={rowIndex}
                                                            nestedColumn={newFullPathSegment}
                                                            onAddNestedRow={onAddNestedRow}
                                                            onDeleteNestedRow={onDeleteNestedRow}
                                                            onCellEditNested={onCellEditNested}
                                                        />
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </React.Fragment>
                    ))}
                </tbody>
            </table>
            {!isCrudDisabled && (
                <button
                    onClick={() => onAddNestedRow(rowIndex, nestedColumn)}
                    className='mt-4 p-2 px-4 bg-green-600 rounded-lg text-xs text-white hover:bg-green-700 transition flex items-center shadow-lg hover:shadow-green-500/30'
                >
                    <Plus className='w-3 h-3 mr-1' /> Add Nested Row
                </button>
            )}
        </div>
    );
};

export default NestedDataTable;
