import React from 'react';
import LeftPanel from './LeftPanel';
import RightPanel from './RightPanel';

const Container = ({ excelFiles, onFileSelected, onFileUpload, excelData, onSheetSelected, onAddRow, onDeleteRow, onCellEdit, isDataModified, onCellEditNested, onAddNestedRow, onDeleteNestedRow, onSaveChanges, toggleLeftPanel, handleSettingEdit }) => {
    return (
        <div className='flex-1 w-full flex overflow-hidden'>
            <LeftPanel
                excelFiles={excelFiles}
                onFileSelected={onFileSelected}
                onFileUpload={onFileUpload}
                toggleLeftPanel={toggleLeftPanel}
            />
            <RightPanel
                excelData={excelData}
                onSheetSelected={onSheetSelected}
                isDataModified={isDataModified}
                onCellEditNested={onCellEditNested}
                onAddNestedRow={onAddNestedRow}
                onDeleteNestedRow={onDeleteNestedRow}
                handleSettingEdit={handleSettingEdit}
                onSaveChanges={onSaveChanges} 
            />
        </div>
    );
};

export default Container;