import React from 'react';
import { X, Save, Settings, AlertTriangle } from 'lucide-react';

const SettingsModal = ({
    data, 
    onClose,
    onSave,
    handleSettingEdit,
    isDataModified
}) => {
    if (!data || data.length === 0) {
        return (
            <div className='fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4'>
                <div className='bg-gray-800 rounded-lg shadow-2xl w-full max-w-xl p-6'>
                    <div className='flex justify-between items-center border-b border-gray-700 pb-3 mb-4'>
                        <h2 className='text-xl font-semibold text-red-400 flex items-center'>
                            <AlertTriangle className='w-5 h-5 mr-2' />
                            Data Not Found
                        </h2>
                        <button onClick={onClose} className='text-gray-400 hover:text-white'>
                            <X size={24} />
                        </button>
                    </div>
                    <p className='text-gray-300'>The 'data.application' configuration sheet could not be loaded or is empty.</p>
                </div>
            </div>
        );
    }

    const settingsObject = data[0];
    const headers = Object.keys(settingsObject);

    const editableItems = headers.map(key => ({
        key,
        value: settingsObject[key],
        type: typeof settingsObject[key],
        isEditable: typeof settingsObject[key] !== 'object'
    }));

    const handleEdit = (key, newValue) => {
        handleSettingEdit(key, newValue);
    };

    return (
        <div className='fixed inset-0 bg-transparent backdrop-blur-xs flex items-center justify-center z-50 p-4'>
            <div className='bg-black rounded-lg shadow-2xl flex flex-col max-h-140'>
                <div className='flex justify-between items-center border-b border-gray-700 p-4 gap-12'>
                    <h2 className='text-2xl font-semibold text-cyan-400 flex items-center'>
                        <Settings className='w-6 h-6 mr-3' />
                        Application Settings
                    </h2>
                    <div className='flex gap-2'>
                        <button
                            onClick={onSave}
                            disabled={!isDataModified}
                            className={`px-4 py-1 rounded-lg text-sm font-medium transition-all flex items-center ${
                                isDataModified
                                    ? 'bg-green-600 hover:bg-green-700'
                                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                            }`}
                        >
                            <Save className='w-4 h-4 mr-2' />
                            Save Changes
                        </button>
                        <button onClick={onClose} className='p-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-white'>
                            <X size={18} />
                        </button>
                    </div>
                </div>

                <div className='m-2 overflow-y-auto flex-1'>
                    <table className='text-left border-collapse'>
                        <thead>
                            <tr className='text-green-500 uppercase text-sm sticky top-0 bg-black'>
                                <th className='p-3 w-1/4'>Setting Key</th>
                                <th className='p-3 w-3/4'>Value</th>
                            </tr>
                        </thead>
                        <tbody>
                            {editableItems.map(({ key, value, isEditable }) => (
                                <tr key={key} className=''>
                                    <td className='p-3 text-gray-200 break-words w-1/4'>{key}</td>
                                    <td className='p-3 w-3/4'>
                                        {isEditable ? (
                                            <input
                                                type='text'
                                                value={value || ''}
                                                onChange={(e) => handleEdit(key, e.target.value)}
                                                className='w-full p-2 bg-gray-900 rounded-sm text-sm text-gray-200 focus:ring-green-500 focus:border-green-500'
                                            />
                                        ) : (
                                            <span className='text-sm text-gray-500'>
                                                [Non-editable {Array.isArray(value) ? 'Array' : 'Object'}]
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;