import React, { useState, useEffect } from "react";
import { X as XIcon } from "lucide-react";
import { Student } from "../hooks/useStudents";

interface EditStudentModalProps {
  student: Student;
  isOpen: boolean;
  onClose: () => void;
  onSave: (id: string, data: Partial<Student>) => Promise<void>;
}

const EditStudentModal: React.FC<EditStudentModalProps> = ({
  student,
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    student_name: "",
    class: "",
    year: "",
    gender: "",
    parent_guardian_name: "",
    address: "",
    phone_number: "",
  });
  const [loading, setLoading] = useState(false);

  const classes = [
    "Pre-K",
    "Kindergarten",
    "Grade 1",
    "Grade 2",
    "Grade 3",
    "Grade 4",
    "Grade 5",
    "Grade 6",
    "Grade 7",
    "Grade 8",
    "Grade 9",
    "Grade 10",
    "Grade 11",
    "Grade 12",
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => (currentYear + i).toString());

  useEffect(() => {
    if (student) {
      setFormData({
        student_name: student.student_name,
        class: student.class,
        year: student.year,
        gender: student.gender,
        parent_guardian_name: student.parent_guardian_name,
        address: student.address,
        phone_number: student.phone_number,
      });
    }
  }, [student]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSave(student.id, formData);
      onClose();
    } catch (error) {
      console.error("Error updating student:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50'>
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
        <div className='flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700'>
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>
            Edit Student - {student.admission_number}
          </h2>
          <button
            onClick={onClose}
            className='p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
          >
            <XIcon className='h-5 w-5 text-gray-500 dark:text-gray-400' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='p-6 space-y-6'>
          {/* Student Information */}
          <div>
            <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-4'>
              Student Information
            </h3>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label
                  htmlFor='student_name'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Student Name *
                </label>
                <input
                  type='text'
                  id='student_name'
                  name='student_name'
                  required
                  value={formData.student_name}
                  onChange={handleInputChange}
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  placeholder="Enter student's full name"
                />
              </div>

              <div>
                <label
                  htmlFor='gender'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Gender *
                </label>
                <select
                  id='gender'
                  name='gender'
                  required
                  value={formData.gender}
                  onChange={handleInputChange}
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                >
                  <option value=''>Select gender</option>
                  <option value='Male'>Male</option>
                  <option value='Female'>Female</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor='class'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Class *
                </label>
                <select
                  id='class'
                  name='class'
                  required
                  value={formData.class}
                  onChange={handleInputChange}
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                >
                  <option value=''>Select class</option>
                  {classes.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor='year'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Academic Year *
                </label>
                <select
                  id='year'
                  name='year'
                  required
                  value={formData.year}
                  onChange={handleInputChange}
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Parent/Guardian Information */}
          <div>
            <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-4'>
              Parent/Guardian Information
            </h3>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label
                  htmlFor='parent_guardian_name'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Parent/Guardian Name *
                </label>
                <input
                  type='text'
                  id='parent_guardian_name'
                  name='parent_guardian_name'
                  required
                  value={formData.parent_guardian_name}
                  onChange={handleInputChange}
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  placeholder='Enter parent/guardian name'
                />
              </div>

              <div>
                <label
                  htmlFor='phone_number'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Phone Number *
                </label>
                <input
                  type='tel'
                  id='phone_number'
                  name='phone_number'
                  required
                  value={formData.phone_number}
                  onChange={handleInputChange}
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  placeholder='Enter phone number'
                />
              </div>

              <div className='md:col-span-2'>
                <label
                  htmlFor='address'
                  className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'
                >
                  Address *
                </label>
                <textarea
                  id='address'
                  name='address'
                  required
                  rows={3}
                  value={formData.address}
                  onChange={handleInputChange}
                  className='w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                  placeholder='Enter complete address'
                />
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className='flex justify-end space-x-4 pt-6 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='button'
              onClick={onClose}
              className='px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={loading}
              className='px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors'
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditStudentModal;
