import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useStudents } from "../hooks/useStudents";
import { useSchoolSettings } from "../hooks/useSchoolSettings";
import { generateAdmissionLetterPDF, generateAdmissionLetterHTML } from "../utils/pdfGenerator";
import { generateAdmissionLetterWord } from "../utils/wordGenerator";
import {
  FilePenLine as EditIcon,
  Search as SearchIcon,
  Filter as FilterIcon,
  Printer as PrinterIcon,
  Download as DownloadIcon,
  FileDown as WordIcon,
  Eye as EyeIcon,
  // CreditCard as EditIcon,
  Trash2 as Trash2Icon,
} from "lucide-react";
import EditStudentModal from "../components/EditStudentModal";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import toast from "react-hot-toast";

import { Student } from "../hooks/useStudents";

const Records: React.FC = () => {
  const { students: records, loading, updateStudent, deleteStudent } = useStudents();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<Student | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { settings } = useSchoolSettings();

  const classes = [
    "Creche",
    "Pre-K",
    "Nursery 1",
    "Nursery 2",
    "Primary 1",
    "Primary 2",
    "Primary 3",
    "Primary 4",
    "Primary 5",
    "Primary 6",
    "Year 7",
    "Year 8",
    "Year 9",
    "Year 10",
    "Year 11",
    "Year 12",
  ];

  const filteredRecords = records.filter((record) => {
    const matchesSearch =
      !searchTerm ||
      record.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.admission_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.parent_guardian_name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass = !filterClass || record.class === filterClass;
    const matchesYear = !filterYear || record.year === filterYear;

    return matchesSearch && matchesClass && matchesYear;
  });
  // Map classes to template IDs
  const getTemplateId = (cls: string): string => {
    const lower = cls.toLowerCase();
    if (lower.includes("creche")) return "CRECHE";
    if (lower.includes("nursery")) return "NURSERY";
    if (lower.includes("primary")) return "PRIMARY";
    if (lower.includes("year 7") || lower.includes("year 8") || lower.includes("year 9"))
      return "JSS";
    if (lower.includes("year 10") || lower.includes("year 11") || lower.includes("year 12"))
      return "SSS";
    return "GENERIC";
  };

  const handleDownloadPDF = async (record: Student) => {
    try {
      const templateId = getTemplateId(record.class);
      await generateAdmissionLetterPDF(record, settings, templateId);
      toast.success("PDF downloaded successfully!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF");
    }
  };

  const handleDownloadWord = async (record: Student) => {
    try {
      const templateId = getTemplateId(record.class);
      await generateAdmissionLetterWord(record, settings, templateId);
      toast.success("Word Doc downloaded successfully!");
    } catch (error) {
      console.error("Error generating Word Doc:", error);
      toast.error("Failed to generate Word Doc");
    }
  };

  const handlePrint = (record: Student) => {
    const templateId = getTemplateId(record.class);
    const letterHTML = generateAdmissionLetterHTML(record, settings, templateId);
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Admission Letter - ${record.student_name}</title>
          <style>
            @page {
              size: A4;
              margin: 25mm;
            }
            body {
              font-family: 'Century Gothic', 'Segoe UI', sans-serif;
              margin: 0;
              padding: 20px;
            }
            img {
              max-width: 100%;
              height: auto;
            }
            .signature {
              display: inline-block;
              width: 45%;
              vertical-align: top;
              text-align: center;
              margin-top: 20px;
            }
            .signature img {
              max-height: 80px;
              margin-bottom: 5px;
            }
          </style>
        </head>
        <body>
          ${letterHTML}
        </body>
      </html>
    `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  const handlePreview = (record: Student) => {
    setSelectedRecord(record);
    setShowPreview(true);
  };

  const handleEdit = (record: Student) => {
    setEditingStudent(record);
  };

  const handleDelete = (record: Student) => {
    setDeletingStudent(record);
  };

  const confirmDelete = async () => {
    if (!deletingStudent) return;

    setDeleteLoading(true);
    try {
      await deleteStudent(deletingStudent.id);
      setDeletingStudent(null);
    } catch (error) {
      console.error("Error deleting student:", error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const getUniqueYears = () => {
    const years = [...new Set(records.map((record) => record.year))];
    return years.sort().reverse();
  };

  if (showPreview && selectedRecord) {
    return (
      <div className='space-y-6'>
        <div className='flex justify-between items-center'>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>Letter Preview</h1>
            <p className='text-gray-600 dark:text-gray-400'>
              {selectedRecord.student_name} - {selectedRecord.admission_number}
            </p>
          </div>
          <div className='flex space-x-3'>
            <button
              onClick={() => handlePrint(selectedRecord)}
              className='inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors'
            >
              <PrinterIcon className='w-5 h-5 mr-2' />
              Print
            </button>
            <button
              onClick={() => handleDownloadPDF(selectedRecord)}
              className='inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors'
            >
              <DownloadIcon className='w-5 h-5 mr-2' />
              Download PDF
            </button>
            <button
              onClick={() => handleDownloadWord(selectedRecord)}
              className='inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors'
            >
              <WordIcon className='w-5 h-5 mr-2' />
              Download Word
            </button>
            <button
              onClick={() => setShowPreview(false)}
              className='inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors'
            >
              Back to Records
            </button>
          </div>
        </div>

        <div
          className='max-w-4xl mx-auto'
          dangerouslySetInnerHTML={{
            __html: generateAdmissionLetterHTML(
              selectedRecord,
              settings,
              getTemplateId(selectedRecord.class),
            ),
          }}
        />
      </div>
    );
  }

  return (
    <>
      <div className='space-y-6'>
        {/* Header */}
        <div>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>Admission Records</h1>
          <p className='text-gray-600 dark:text-gray-400'>
            View and manage all student admission records
          </p>
        </div>

        {/* Filters */}
        <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
          <div className='flex flex-col md:flex-row gap-4'>
            {/* Search */}
            <div className='flex-1'>
              <div className='relative'>
                <SearchIcon className='absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400' />
                <input
                  type='text'
                  placeholder='Search by student name, admission number, or parent name...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
                />
              </div>
            </div>

            {/* Class Filter */}
            <div>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className='px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
              >
                <option value=''>All Classes</option>
                {classes.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Filter */}
            <div>
              <select
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className='px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors'
              >
                <option value=''>All Years</option>
                {getUniqueYears().map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className='mt-4 text-sm text-gray-600 dark:text-gray-400'>
            Showing {filteredRecords.length} of {records.length} records
          </div>
        </div>

        {/* Records Table */}
        <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
          {loading ? (
            <div className='flex items-center justify-center h-64'>
              <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
            </div>
          ) : filteredRecords.length > 0 ? (
            <div className='overflow-x-auto'>
              <table className='w-full'>
                <thead className='bg-gray-50 dark:bg-gray-700'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Student Info
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Class & Year
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Parent/Guardian
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Contact
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Date Added
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                  {filteredRecords.map((record) => (
                    <tr key={record.id} className='hover:bg-gray-50 dark:hover:bg-gray-700'>
                      <td className='px-6 py-4'>
                        <div>
                          <div className='text-sm font-medium text-gray-900 dark:text-white'>
                            {record.student_name}
                          </div>
                          <div className='text-sm text-gray-500 dark:text-gray-400'>
                            {record.admission_number}
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4'>
                        <div>
                          <div className='text-sm text-gray-900 dark:text-white'>
                            {record.class}
                          </div>
                          <div className='text-sm text-gray-500 dark:text-gray-400'>
                            {record.year}
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4'>
                        <div className='text-sm text-gray-900 dark:text-white'>
                          {record.parent_guardian_name}
                        </div>
                      </td>
                      <td className='px-6 py-4'>
                        <div className='text-sm text-gray-900 dark:text-white'>
                          {record.phone_number}
                        </div>
                      </td>
                      <td className='px-6 py-4 text-sm text-gray-500 dark:text-gray-400'>
                        {new Date(record.created_at).toLocaleDateString()}
                      </td>
                      <td className='px-6 py-4'>
                        <div className='flex space-x-1'>
                          <button
                            onClick={() => handlePreview(record)}
                            className='p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900 rounded-lg transition-colors'
                            title='Preview Letter'
                          >
                            <EyeIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handleEdit(record)}
                            className='p-2 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 dark:hover:bg-yellow-900 rounded-lg transition-colors'
                            title='Edit Student'
                          >
                            <EditIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handlePrint(record)}
                            className='p-2 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900 rounded-lg transition-colors'
                            title='Print Letter'
                          >
                            <PrinterIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handleDownloadPDF(record)}
                            className='p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900 rounded-lg transition-colors'
                            title='Download PDF'
                          >
                            <DownloadIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handleDownloadWord(record)}
                            className='p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900 rounded-lg transition-colors'
                            title='Download Word'
                          >
                            <WordIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(record)}
                            className='p-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900 rounded-lg transition-colors'
                            title='Delete Student'
                          >
                            <Trash2Icon className='h-4 w-4' />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className='px-6 py-12 text-center'>
              <FilterIcon className='mx-auto h-12 w-12 text-gray-400 dark:text-gray-500' />
              <h3 className='mt-2 text-sm font-medium text-gray-900 dark:text-white'>
                No records found
              </h3>
              <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>
                Try adjusting your search or filter criteria.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Student Modal */}
      {editingStudent && (
        <EditStudentModal
          student={editingStudent}
          isOpen={!!editingStudent}
          onClose={() => setEditingStudent(null)}
          onSave={updateStudent}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingStudent && (
        <DeleteConfirmModal
          isOpen={!!deletingStudent}
          onClose={() => setDeletingStudent(null)}
          onConfirm={confirmDelete}
          title='Delete Student'
          message='Are you sure you want to delete this student record? This will also delete all associated admission letters.'
          itemName={`${deletingStudent.student_name} (${deletingStudent.admission_number})`}
          loading={deleteLoading}
        />
      )}
    </>
  );
};

export default Records;
