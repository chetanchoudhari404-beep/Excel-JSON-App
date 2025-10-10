import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Sheet, AlertTriangle, Download, FolderKanban, Dot, CircleCheckBig, ChevronDown, ChevronRight, Settings } from 'lucide-react';
import NestedTabs from './NestedTabs';
import SettingsModal from './SettingsModal';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';

const DEFAULT_COL_WIDTH = 200;
const DEFAULT_ROW_HEIGHT = 40;

const toTitleCase = (str) => {
    if (!str) return str;
    return str.split(/[\s_-]+/)
        .map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(' ');
};

const formatSheetNames = (sheetNames) => {
    const splitNames = sheetNames.map(fullName => {
        const segments = fullName.split('.');
        const lastSegment = segments.pop();
        const prefix = segments.join('.');
        return { fullName, lastSegment, prefix };
    });

    const lastSegmentCounts = splitNames.reduce((acc, { lastSegment }) => {
        acc[lastSegment] = (acc[lastSegment] || 0) + 1;
        return acc;
    }, {});

    return splitNames.map(({ fullName, lastSegment, prefix }) => {
        const isDuplicate = lastSegmentCounts[lastSegment] > 1;

        let displayName;
        if (isDuplicate && prefix) {
            const prefixParts = prefix.split('.');
            const lastPrefixPart = prefixParts.pop();
            displayName = `${lastPrefixPart} / ${lastSegment}`;
        } else {
            displayName = lastSegment;
        }

        return { fullName, displayName: toTitleCase(displayName) };
    });
};

const RightPanel = ({ excelData, onSheetSelected, handleSettingEdit, isDataModified, onCellEditNested, onAddNestedRow, onDeleteNestedRow, onSaveChanges }) => {

    const { theme } = useTheme();

    const [editingCell, setEditingCell] = useState(null);
    const [columnWidths, setColumnWidths] = useState({});
    const [rowHeights, setRowHeights] = useState({});
    const [resizingCol, setResizingCol] = useState(null);
    const [resizingRow, setResizingRow] = useState(null);
    const [expandedRows, setExpandedRows] = useState({});
    const [columnsToHide, setColumnsToHide] = useState([]);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

    const colResizeInfo = useRef({ startX: 0, startWidth: 0 });
    const rowResizeInfo = useRef({ startY: 0, startHeight: 0 });

    const handleMouseMove = useCallback((e) => {
        if (!resizingCol) return;
        const { startX, startWidth } = colResizeInfo.current;
        const deltaX = e.clientX - startX;
        const newWidth = Math.max(50, startWidth + deltaX);
        setColumnWidths(prevWidths => ({ ...prevWidths, [resizingCol]: newWidth }));
    }, [resizingCol]);

    const handleMouseUp = useCallback(() => {
        if (resizingCol) {
            setResizingCol(null);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'default';
        }
    }, [resizingCol, handleMouseMove]);

    const handleRowMouseMove = useCallback((e) => {
        if (resizingRow === null) return;
        const { startY, startHeight } = rowResizeInfo.current;
        const deltaY = e.clientY - startY;
        const newHeight = Math.max(20, startHeight + deltaY);
        setRowHeights(prevHeights => ({ ...prevHeights, [resizingRow]: newHeight }));
    }, [resizingRow]);

    const handleRowMouseUp = useCallback(() => {
        if (resizingRow !== null) {
            setResizingRow(null);
            window.removeEventListener('mousemove', handleRowMouseMove);
            window.removeEventListener('mouseup', handleRowMouseUp);
            document.body.style.cursor = 'default';
        }
    }, [resizingRow, handleRowMouseMove]);

    useEffect(() => {
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('mousemove', handleRowMouseMove);
            window.removeEventListener('mouseup', handleRowMouseUp);
        };
    }, [handleMouseMove, handleMouseUp, handleRowMouseMove, handleRowMouseUp]);

    useEffect(() => {
        if (!excelData || !excelData.headers) return;
        const hiddenCols = excelData.headers.filter(header => {
            const firstRowValue = excelData.rows?.[0]?.[header];
            return firstRowValue && (typeof firstRowValue === 'object' && !Array.isArray(firstRowValue) || (Array.isArray(firstRowValue) && firstRowValue.every(item => typeof item === 'object')));
        });
        setColumnsToHide(hiddenCols);
        const newColWidths = excelData.headers.reduce((acc, header) => {
            acc[header] = columnWidths[header] || DEFAULT_COL_WIDTH;
            return acc;
        }, {});
        setColumnWidths(newColWidths);
        const newRowHeights = excelData.rows.reduce((acc, _, index) => {
            acc[index] = rowHeights[index] || DEFAULT_ROW_HEIGHT;
            return acc;
        }, {});
        setRowHeights(newRowHeights);
    }, [excelData?.headers?.length, excelData?.rows?.length]);

    const handleMouseDown = (e, header) => {
        e.stopPropagation();
        e.preventDefault();
        const headerWidth = columnWidths[header];
        if (headerWidth) {
            setResizingCol(header);
            colResizeInfo.current.startX = e.clientX;
            colResizeInfo.current.startWidth = headerWidth;
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
        }
    };

    const handleRowMouseDown = (e, rowIndex) => {
        e.stopPropagation();
        e.preventDefault();
        const rowElement = e.currentTarget.closest('tr');
        if (!rowElement) return;
        const currentHeight = rowElement.offsetHeight;
        setResizingRow(rowIndex);
        rowResizeInfo.current.startY = e.clientY;
        rowResizeInfo.current.startHeight = currentHeight;
        window.addEventListener('mousemove', handleRowMouseMove);
        window.addEventListener('mouseup', handleRowMouseUp);
        document.body.style.cursor = 'row-resize';
    };

    const handleToggleExpand = (rowIndex) => {
        setExpandedRows(prev => ({
            ...prev,
            [rowIndex]: !prev[rowIndex]
        }));
    };

    const handleCellEditNested = (rowIndex, nestedPath, itemIndex, nestedHeader, newValue) => {
        setEditingCell(null);
        onCellEditNested(rowIndex, nestedPath, itemIndex, nestedHeader, newValue);
    };

    const handleAddNestedRow = (rowIndex, nestedPath) => {
        onAddNestedRow(rowIndex, nestedPath);
    };

    const handleDeleteNestedRow = (rowIndex, nestedPath, itemIndex) => {
        onDeleteNestedRow(rowIndex, nestedPath, itemIndex);
    };

    const visibleHeaders = excelData?.headers?.filter(h => !columnsToHide.includes(h)) || [];
    const totalTableWidth = visibleHeaders.reduce((sum, header) => sum + (columnWidths[header] || DEFAULT_COL_WIDTH), 0) + 40; // + 40 for the row expander/index column

    const renderTab = (sheetName, displayName) => {
        const isActive = excelData.currentSheet === sheetName;
        return (
            <button
                key={sheetName}
                className={`py-2 px-4 text-sm font-medium transition flex items-center ${isActive
                    ? theme === 'dark' ? 'bg-gray-700 border-b-2 border-green-500 text-green-400' : 'border-b-3 border-blue-500'
                    : theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'hover:bg-gray-300'
                    } rounded-t focus:outline-none`}
                onClick={() => onSheetSelected(sheetName)}
            >
                <Sheet className='w-4 h-4 mr-1' />
                {displayName}
            </button>
        );
    };

    const applicationData = excelData?.fullJsonData?.data?.['application'];
    const handleOpenSettings = async () => {
        if (isDataModified && excelData.currentSheet !== 'data.application') {
            alert('Please switch to a different sheet or save changes before opening settings.');
        }
        setIsSettingsModalOpen(true);
    };

    if (excelData && excelData.error) {
        return (
            <div className='flex-1 p-8 h-full flex items-center justify-center bg-gray-900'>
                <div className='text-center p-6 border border-red-500 bg-gray-800 rounded-lg shadow-xl'>
                    <AlertTriangle className='w-8 h-8 text-red-500 mx-auto mb-3' />
                    <h2 className='text-xl font-semibold text-red-400 mb-2'>Error Loading Data</h2>
                    <p className='text-gray-400'>{excelData.error}</p>
                </div>
            </div>
        );
    }


    const sheetsToIgnore = ['data.application', 'data.apiconfig'];
    const filteredSheetNames = excelData?.sheetNames?.filter(name =>
        !sheetsToIgnore.includes(name)
    ) || [];

    const tabsToRender = formatSheetNames(filteredSheetNames);

    const handleDownload = async (filePath, filename) => {
        try {
            const response = await fetch(`http://localhost:3000/json/download?path=${encodeURIComponent(filePath)}`, {
                method: 'GET',
            });

            console.log(response);

            if (!response.ok) {
                throw new Error('Failed to download file.');
            }

            // Convert response to blob
            const blob = await response.blob();

            // Create temporary link for download
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filePath.split('\\').pop(); // Extract filename from path
            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
            toast.success(`${filename} file downloaded !`);

        } catch (error) {
            console.error('Error downloading file:', error);
        }
    };


    return (
        <div className={`flex-1 p-4 flex flex-col overflow-hidden ${theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-100 text-black'} font-sans`}>
            {excelData ? (
                <div className='w-full h-full flex flex-col'>
                    <div className='flex justify-between items-start mb-4'>

                        <div className='flex flex-col items-start gap-1'>
                            <div className='flex gap-2 items-center text-lg font-semibold'>
                                <FolderKanban className='w-5 h-5' />
                                <h1>{excelData.filename}</h1>
                            </div>
                            {isDataModified ? (
                                <div className={`flex items-center text-xs ${theme === 'dark' ? 'text-yellow-400' : 'text-red-600'}`}>
                                    <Dot className='w-6 h-6 animate-pulse' />
                                    <span>Unsaved Changes (Auto-save on sheet switch)</span>
                                </div>
                            ) : (
                                <div className={`flex items-center text-xs ${theme === 'dark' ? 'text-green-400' : 'text-blue-700'}`}>
                                    <CircleCheckBig className='w-3 h-3 mr-1' />
                                    <span>All changes saved.</span>
                                </div>
                            )}
                        </div>
                        <div className='flex items-center gap-2'>
                            <button
                                onClick={() => { handleDownload(excelData.path, excelData.filename) }}
                                className='border px-2 py-1 rounded-md flex items-center gap-2 cursor-pointer hover:border-2'>
                                <Download className='w-4 h-4' />
                                Download
                            </button>

                            <button
                                onClick={handleOpenSettings}
                                className={`px-4 py-2 ${theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-400 hover:bg-gray-500'} rounded-lg text-sm font-medium transition-colors flex items-center cursor-pointer`}
                                title='Edit Application Settings (data.application sheet)'
                            >
                                <Settings className='w-4 h-4 mr-2' />
                                Settings
                            </button>
                        </div>


                    </div>
                    {tabsToRender.length > 0 && (
                        <div className={`flex overflow-x-auto mb-4 ${theme === 'dark' ? 'bg-gray-800 border-b border-gray-700' : 'bg-gray-200'} rounded`}>
                            {tabsToRender.map(tab => renderTab(tab.fullName, tab.displayName))}
                        </div>
                    )}
                    <div className={`flex-1 overflow-auto border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} rounded-b-lg shadow-2xl`}>
                        {excelData.headers.length > 0 ? (
                            <table
                                className='text-sm table-fixed border-collapse'
                                style={{ width: `${totalTableWidth}px` }}
                            >
                                <colgroup>
                                    <col style={{ width: '40px' }} />
                                    {visibleHeaders.map(header => (
                                        <col key={header} style={{ width: `${columnWidths[header] || DEFAULT_COL_WIDTH}px` }} />
                                    ))}
                                </colgroup>
                                <thead className={`${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'} sticky top-0 z-10 shadow-md`}>
                                    <tr>
                                        <th className={`p-3 border-r ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} w-10`}></th>
                                        {visibleHeaders.map(header => (
                                            <th
                                                key={header}
                                                style={{ width: `${columnWidths[header] || DEFAULT_COL_WIDTH}px` }}
                                                className={`p-3 border-r ${theme === 'dark' ? 'border-gray-700 text-green-400' : 'border-gray-300'} text-left font-semibold whitespace-nowrap overflow-hidden relative select-none`}
                                            >
                                                <div className="flex items-center h-full">
                                                    {toTitleCase(header)}
                                                </div>
                                                <div
                                                    className={`absolute top-0 right-0 h-full w-2 z-20 transition-colors cursor-col-resize 
                                                        ${resizingCol === header ? 'bg-green-500' : 'hover:bg-green-500/50'}`}
                                                    onMouseDown={(e) => handleMouseDown(e, header)}
                                                    style={{ width: '8px', right: '-4px' }}
                                                />
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {excelData.rows.length > 0 ? (
                                        excelData.rows.map((row, index) => (
                                            <React.Fragment key={index}>
                                                <tr
                                                    className={`transition ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-gray-300'}`}
                                                    style={{ height: `${rowHeights[index] || DEFAULT_ROW_HEIGHT}px` }}
                                                >
                                                    <td className={`p-0 border-r border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} w-10 text-center relative`}>
                                                        {columnsToHide.length > 0 && (
                                                            <button
                                                                onClick={() => handleToggleExpand(index)}
                                                                className="p-1 rounded hover:bg-gray-700"
                                                            >
                                                                {expandedRows[index] ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                                            </button>
                                                        )}
                                                        <div
                                                            className={`absolute bottom-0 left-0 w-full z-20 transition-colors cursor-row-resize 
                                                                ${resizingRow === index ? 'bg-green-500' : 'hover:bg-gray-700/50'}`}
                                                            onMouseDown={(e) => handleRowMouseDown(e, index)}
                                                            style={{ height: '4px', bottom: '-2px' }}
                                                        />
                                                    </td>
                                                    {visibleHeaders.map(header => (
                                                        <td
                                                            key={header}
                                                            className={`border-r border-b ${theme === 'dark' ? 'border-gray-700' : 'border-gray-300'} transition p-0 align-top relative`}
                                                            style={{ height: '100%' }}
                                                        >
                                                            <div className="w-full h-full px-2 py-1 overflow-hidden text-ellipsis whitespace-wrap flex items-center hover:cursor-not-allowed"
                                                                title={row[header] !== undefined && row[header] !== null ? String(row[header]) : ''}
                                                            >
                                                                {row[header] !== undefined && row[header] !== null ? String(row[header]) : ''}
                                                            </div>
                                                        </td>
                                                    ))}
                                                </tr>
                                                {expandedRows[index] && (
                                                    <tr key={`${index}-nested`}>
                                                        <td colSpan={visibleHeaders.length + 1}>
                                                            <NestedTabs
                                                                data={excelData.rows[index]}
                                                                headers={columnsToHide}
                                                                rowIndex={index}
                                                                onCellEditNested={handleCellEditNested}
                                                                onAddNestedRow={handleAddNestedRow}
                                                                onDeleteNestedRow={handleDeleteNestedRow}
                                                            />
                                                        </td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={excelData.headers.length + 1}>
                                                <div className='p-8 text-center text-gray-400 bg-gray-800 h-full flex items-center justify-center'>
                                                    <p className='text-lg'>
                                                        No data rows found in this sheet.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        ) : (
                            <div className='p-8 text-center text-gray-400 bg-gray-800 h-full flex items-center justify-center'>
                                <p className='text-lg'>
                                    No headers or data found in sheet.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className='h-full flex items-center justify-center'>
                    <p className='text-lg p-8 rounded-lg shadow-xl border border-gray-700'>
                        Select an Json file from the left panel to display its data.
                    </p>
                </div>
            )}

            {isSettingsModalOpen && applicationData && (
                <SettingsModal
                    data={applicationData}
                    onClose={() => setIsSettingsModalOpen(false)}
                    onSave={onSaveChanges}
                    handleSettingEdit={handleSettingEdit}
                    isDataModified={isDataModified}
                />
            )}
        </div>
    );
};

export default RightPanel;