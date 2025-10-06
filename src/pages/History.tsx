import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useSchoolSettings } from "../hooks/useSchoolSettings";
import { generateAdmissionLetterPDF, generateAdmissionLetterHTML } from "../utils/pdfGenerator";
import { generateAdmissionLetterWord } from "../utils/wordGenerator";
import {
  Clock as ClockIcon,
  Printer as PrinterIcon,
  Download as DownloadIcon,
  FileDown as WordIcon,
  Eye as EyeIcon,
  Trash2 as Trash2Icon,
} from "lucide-react";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import toast from "react-hot-toast";

interface HistoryRecord {
  id: string;
  student_id: string;
  letter_content: string;
  generated_at: string;
  generated_by: string;
  status: string;
  students: {
    student_name: string;
    admission_number: string;
    class: string;
    year: string;
    gender: string;
    parent_guardian_name: string;
    address: string;
    phone_number: string;
  };
  profiles?: {
    full_name: string;
    email: string;
  };
}

const History: React.FC = () => {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<HistoryRecord | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { settings } = useSchoolSettings();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from("admission_letters")
        .select(
          `
          *,
          students (
            student_name,
            admission_number,
            class,
            year,
            gender,
            parent_guardian_name,
            address,
            phone_number
          )
        `,
        )
        .order("generated_at", { ascending: false });

      if (error) throw error;
      setHistory(data || []);
    } catch (error) {
      console.error("Error fetching history:", error);
      toast.error("Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (record: HistoryRecord) => {
    setDeletingRecord(record);
  };

  const confirmDelete = async () => {
    if (!deletingRecord) return;

    setDeleteLoading(true);
    try {
      const { error } = await supabase
        .from("admission_letters")
        .delete()
        .eq("id", deletingRecord.id);

      if (error) throw error;

      setHistory((prev) => prev.filter((record) => record.id !== deletingRecord.id));
      setDeletingRecord(null);
      toast.success("Admission letter deleted successfully!");
    } catch (error) {
      console.error("Error deleting admission letter:", error);
      toast.error("Failed to delete admission letter");
    } finally {
      setDeleteLoading(false);
    }
  };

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

  const handleDownloadPDF = async (record: HistoryRecord) => {
    try {
      const studentData = {
        id: record.student_id,
        admission_number: record.students.admission_number,
        student_name: record.students.student_name,
        class: record.students.class,
        year: record.students.year,
        gender: record.students.gender,
        parent_guardian_name: record.students.parent_guardian_name,
        address: record.students.address,
        phone_number: record.students.phone_number,
        created_at: record.generated_at,
        created_by: record.generated_by,
      };
      const templateId = getTemplateId(record.students.class);
      await generateAdmissionLetterPDF(studentData, settings, templateId);
      toast.success("PDF downloaded successfully!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to generate PDF");
    }
  };

  const handleDownloadWord = async (record: HistoryRecord) => {
    try {
      const studentData = {
        id: record.student_id,
        admission_number: record.students.admission_number,
        student_name: record.students.student_name,
        class: record.students.class,
        year: record.students.year,
        gender: record.students.gender,
        parent_guardian_name: record.students.parent_guardian_name,
        address: record.students.address,
        phone_number: record.students.phone_number,
        created_at: record.generated_at,
        created_by: record.generated_by,
      };
      const templateId = getTemplateId(record.students.class);
      await generateAdmissionLetterWord(studentData, settings, templateId);
      toast.success("Word downloaded successfully!");
    } catch (error) {
      console.error("Error generating Word file:", error);
      toast.error("Failed to generate Word document");
    }
  };

  const handlePrint = (record: HistoryRecord) => {
    const studentData = {
      id: record.student_id,
      admission_number: record.students.admission_number,
      student_name: record.students.student_name,
      class: record.students.class,
      year: record.students.year,
      gender: record.students.gender,
      parent_guardian_name: record.students.parent_guardian_name,
      address: record.students.address,
      phone_number: record.students.phone_number,
      created_at: record.generated_at,
      created_by: record.generated_by,
    };
    const templateId = getTemplateId(record.students.class);
    const letterHTML = generateAdmissionLetterHTML(studentData, settings, templateId);
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Admission Letter - ${record.students.student_name}</title>
            <style>
              body { font-family: 'Times New Roman', serif; margin: 0; padding: 20px; }
              img { max-width: 120px; height: auto; }
              @media print {
                body { margin: 0; }
                .no-print { display: none; }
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

  const handlePreview = (record: HistoryRecord) => {
    setSelectedRecord(record);
    setShowPreview(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "generated":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "printed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "downloaded":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  if (showPreview && selectedRecord) {
    const studentData = {
      id: selectedRecord.student_id,
      admission_number: selectedRecord.students.admission_number,
      student_name: selectedRecord.students.student_name,
      class: selectedRecord.students.class,
      year: selectedRecord.students.year,
      gender: selectedRecord.students.gender,
      parent_guardian_name: selectedRecord.students.parent_guardian_name,
      address: selectedRecord.students.address,
      phone_number: selectedRecord.students.phone_number,
      created_at: selectedRecord.generated_at,
      created_by: selectedRecord.generated_by,
    };

    return (
      <div className='space-y-6'>
        <div className='flex justify-between items-center'>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              Admission Letter Preview
            </h1>
            <p className='text-gray-600 dark:text-gray-400'>
              Generated on {new Date(selectedRecord.generated_at).toLocaleString()}
            </p>
          </div>
          <div className='flex space-x-3'>
            <button
              onClick={() => handlePrint(selectedRecord)}
              className='inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg'
            >
              <PrinterIcon className='w-5 h-5 mr-2' /> Reprint
            </button>
            <button
              onClick={() => handleDownloadPDF(selectedRecord)}
              className='inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg'
            >
              <DownloadIcon className='w-5 h-5 mr-2' /> PDF
            </button>
            <button
              onClick={() => handleDownloadWord(selectedRecord)}
              className='inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg'
            >
              <WordIcon className='w-5 h-5 mr-2' /> Word
            </button>
            <button
              onClick={() => setShowPreview(false)}
              className='inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg'
            >
              Back
            </button>
          </div>
        </div>

        <div className='bg-white dark:bg-gray-800 rounded-lg shadow border p-8'>
          <div
            className='max-w-4xl mx-auto'
            dangerouslySetInnerHTML={{
              __html: generateAdmissionLetterHTML(
                studentData,
                settings,
                getTemplateId(selectedRecord.students.class),
              ),
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className='space-y-6'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>Letter History</h1>
          <p className='text-gray-600 dark:text-gray-400'>
            View all generated admission letters, reprint or download them
          </p>
        </div>

        <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
          {loading ? (
            <div className='flex items-center justify-center h-64'>
              <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
            </div>
          ) : history.length > 0 ? (
            <div className='overflow-x-auto'>
              <table className='w-full'>
                <thead className='bg-gray-50 dark:bg-gray-700'>
                  <tr>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Student
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Class & Year
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Generated
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Status
                    </th>
                    <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase'>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                  {history.map((record) => (
                    <tr key={record.id} className='hover:bg-gray-50 dark:hover:bg-gray-700'>
                      <td className='px-6 py-4'>
                        <div>
                          <div className='font-medium text-gray-900 dark:text-white'>
                            {record.students.student_name}
                          </div>
                          <div className='text-sm text-gray-500 dark:text-gray-400'>
                            {record.students.admission_number}
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4'>
                        <div>
                          <div className='text-gray-900 dark:text-white'>
                            {record.students.class}
                          </div>
                          <div className='text-sm text-gray-500 dark:text-gray-400'>
                            {record.students.year}
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4'>
                        <div>
                          <div className='text-gray-900 dark:text-white'>
                            {new Date(record.generated_at).toLocaleDateString()}
                          </div>
                          <div className='text-sm text-gray-500 dark:text-gray-400'>
                            {new Date(record.generated_at).toLocaleTimeString()}
                          </div>
                        </div>
                      </td>
                      <td className='px-6 py-4'>
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                            record.status,
                          )}`}
                        >
                          {record.status}
                        </span>
                      </td>
                      <td className='px-6 py-4'>
                        <div className='flex space-x-1'>
                          <button
                            onClick={() => handlePreview(record)}
                            title='Preview'
                            className='p-2 text-blue-600 hover:bg-blue-100 rounded-lg'
                          >
                            <EyeIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handlePrint(record)}
                            title='Print'
                            className='p-2 text-green-600 hover:bg-green-100 rounded-lg'
                          >
                            <PrinterIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handleDownloadPDF(record)}
                            title='PDF'
                            className='p-2 text-purple-600 hover:bg-purple-100 rounded-lg'
                          >
                            <DownloadIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handleDownloadWord(record)}
                            title='Word'
                            className='p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg'
                          >
                            <WordIcon className='h-4 w-4' />
                          </button>
                          <button
                            onClick={() => handleDelete(record)}
                            title='Delete'
                            className='p-2 text-red-600 hover:bg-red-100 rounded-lg'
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
              <ClockIcon className='mx-auto h-12 w-12 text-gray-400' />
              <h3 className='mt-2 text-sm font-medium text-gray-900 dark:text-white'>
                No history yet
              </h3>
              <p className='mt-1 text-sm text-gray-500'>
                Admission letters you generate will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

      {deletingRecord && (
        <DeleteConfirmModal
          isOpen={!!deletingRecord}
          onClose={() => setDeletingRecord(null)}
          onConfirm={confirmDelete}
          title='Delete Admission Letter'
          message='Are you sure you want to delete this admission letter?'
          itemName={`${deletingRecord.students.student_name} - ${deletingRecord.students.admission_number}`}
          loading={deleteLoading}
        />
      )}
    </>
  );
};

export default History;
