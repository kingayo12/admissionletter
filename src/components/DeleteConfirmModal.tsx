import React from "react";
import { AlertTriangle as AlertTriangleIcon, X as XIcon } from "lucide-react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  itemName: string;
  loading?: boolean;
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  itemName,
  loading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50'>
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full'>
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700'>
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white flex items-center'>
            <AlertTriangleIcon className='h-6 w-6 text-red-500 mr-2' />
            {title}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <XIcon className='h-5 w-5 text-gray-500 dark:text-gray-400' />
          </button>
        </div>

        <div className='p-6'>
          <p className='text-gray-600 dark:text-gray-400 mb-4'>{message}</p>
          <div className='bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4'>
            <p className='text-red-800 dark:text-red-200 font-medium'>"{itemName}"</p>
          </div>
          <p className='text-sm text-gray-500 dark:text-gray-400 mt-4'>
            This action cannot be undone.
          </p>
        </div>

        <div className='flex justify-end space-x-4 p-6 border-t border-gray-200 dark:border-gray-700'>
          <button
            onClick={onClose}
            disabled={loading}
            className='px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50'
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className='px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-lg transition-colors'
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
