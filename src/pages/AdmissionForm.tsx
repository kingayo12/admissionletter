import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStudents, Student } from "../hooks/useStudents";
import { useSchoolSettings } from "../hooks/useSchoolSettings";
import { generateAdmissionLetterPDF, generateAdmissionLetterHTML } from "../utils/pdfGenerator";
import { generateAdmissionLetterWord } from "../utils/wordGenerator";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import {
  Printer as PrinterIcon,
  Download as DownloadIcon,
  FileDown as WordIcon,
} from "lucide-react";

type Template = {
  id: "CRECHE" | "NURSERY" | "PRIMARY" | "JSS" | "SSS";
  name: string;
};

const templates: Template[] = [
  { id: "CRECHE", name: "Creche Admission Letter" },
  { id: "NURSERY", name: "Nursery Admission Letter" },
  { id: "PRIMARY", name: "Primary Admission Letter" },
  { id: "JSS", name: "Junior Secondary Admission Letter" },
  { id: "SSS", name: "Senior Secondary Admission Letter" },
];

const getTemplateIdForClass = (studentClass: string): Template["id"] => {
  const normalized = studentClass.toLowerCase();
  if (normalized.includes("creche") || normalized.includes("pre-creche")) return "CRECHE";
  if (normalized.includes("nursery") || normalized.includes("kindergarten")) return "NURSERY";
  if (
    normalized.includes("primary 1") ||
    normalized.includes("primary 2") ||
    normalized.includes("primary 3") ||
    normalized.includes("primary 4") ||
    normalized.includes("primary 5") ||
    normalized.includes("primary 6")
  )
    return "PRIMARY";
  if (
    normalized.includes("year 7") ||
    normalized.includes("year 8") ||
    normalized.includes("year 9")
  )
    return "JSS";
  if (
    normalized.includes("year 10") ||
    normalized.includes("year 11") ||
    normalized.includes("year 12")
  )
    return "SSS";
  return "PRIMARY";
};

const AdmissionForm: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addStudent, generateAdmissionNumber } = useStudents();
  const { settings } = useSchoolSettings();

  const [loading, setLoading] = useState(false);
  const [generatedStudent, setGeneratedStudent] = useState<Student | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState({
    student_name: "",
    class: "",
    year: new Date().getFullYear().toString(),
    gender: "",
    parent_guardian_name: "",
    address: "",
    phone_number: "",
    template_id: "PRIMARY" as Template["id"],
  });

  const classes = [
    "Creche",
    "Pre-Nursery",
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

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => (currentYear + i).toString());

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "class") {
      const recommendedTemplate = getTemplateIdForClass(value);
      setFormData((prev) => ({ ...prev, class: value, template_id: recommendedTemplate }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const generateLetterContent = (
    student: Student,
    schoolSettings: typeof settings,
    templateId: Template["id"],
  ) => generateAdmissionLetterHTML(student, schoolSettings, templateId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const admissionNumber = await generateAdmissionNumber(formData.year, formData.class);
      const student = await addStudent({ ...formData, admission_number: admissionNumber });

      if (student) {
        const letterContent = generateLetterContent(student, settings, formData.template_id);
        const { error } = await supabase.from("admission_letters").insert({
          student_id: student.id,
          letter_content: letterContent,
          generated_by: user.id,
          status: "generated",
        });
        if (error) throw error;

        setGeneratedStudent(student);
        setShowPreview(true);
        toast.success("Student admission created successfully!");
      }
    } catch (err) {
      console.error("Error creating admission:", err);
      toast.error("Failed to create admission");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!generatedStudent) return;
    try {
      await generateAdmissionLetterPDF(generatedStudent, settings, formData.template_id);
      toast.success("PDF downloaded successfully!");
    } catch {
      toast.error("Failed to generate PDF");
    }
  };

  const handleDownloadWord = async () => {
    if (!generatedStudent) return;
    try {
      await generateAdmissionLetterWord(generatedStudent, settings, formData.template_id);
      toast.success("Word document downloaded successfully!");
    } catch {
      toast.error("Failed to generate Word document");
    }
  };

  const handlePrint = () => {
    if (!generatedStudent) return;
    const html = generateLetterContent(generatedStudent, settings, formData.template_id);
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Admission Letter - ${generatedStudent.student_name}</title>
              <style>
                body { font-family: 'Times New Roman', serif; margin: 0; padding: 20px; }
                @media print { body { margin: 0; } .no-print { display: none; } }
              </style>
            </head>
            <body>${html}</body>
          </html>
        `);
      win.document.close();
      win.focus();
      win.print();
    }
  };

  const resetForm = () => {
    setFormData({
      student_name: "",
      class: "",
      year: new Date().getFullYear().toString(),
      gender: "",
      parent_guardian_name: "",
      address: "",
      phone_number: "",
      template_id: "PRIMARY",
    });
    setGeneratedStudent(null);
    setShowPreview(false);
  };

  if (showPreview && generatedStudent) {
    const currentTemplate = templates.find((t) => t.id === formData.template_id);
    return (
      <div className='max-w-5xl mx-auto my-10 px-4'>
        <div className='flex flex-wrap justify-between items-center mb-6 gap-3'>
          <div>
            <h1 className='text-2xl font-semibold text-gray-800 dark:text-gray-100'>
              Admission Letter Preview
            </h1>
            <p className='text-gray-600 dark:text-gray-400'>
              Review and download the admission letter.{" "}
              <span className='font-semibold text-blue-600 dark:text-blue-400'>
                Template: {currentTemplate?.name}
              </span>
            </p>
          </div>
          <div className='flex flex-wrap gap-2'>
            <button
              onClick={handlePrint}
              className='flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg'
            >
              <PrinterIcon size={18} /> Print
            </button>
            <button
              onClick={handleDownloadPDF}
              className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg'
            >
              <DownloadIcon size={18} /> PDF
            </button>
            <button
              onClick={handleDownloadWord}
              className='flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg'
            >
              <WordIcon size={18} /> DOCX
            </button>
            <button
              onClick={resetForm}
              className='border border-gray-400 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700'
            >
              Create Another
            </button>
          </div>
        </div>

        <div
          className='bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 prose dark:prose-invert max-w-none'
          dangerouslySetInnerHTML={{
            __html: generateLetterContent(generatedStudent, settings, formData.template_id),
          }}
        />
      </div>
    );
  }

  return (
    <div className=' mx-auto my-2 px-4'>
      <header className='mb-6'>
        <h1 className='text-3xl font-semibold text-gray-800 dark:text-gray-100'>
          New Student Admission
        </h1>
        <p className='text-gray-600 dark:text-gray-400'>
          Fill in the student details to generate an admission letter.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className='bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 space-y-6'
      >
        {/* Student Information */}
        <section>
          <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4'>
            Student Information
          </h2>
          <div className='grid md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Class</label>
              <select
                name='class'
                value={formData.class}
                onChange={handleInputChange}
                required
                className='w-full border rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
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
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>
                Academic Year
              </label>
              <select
                name='year'
                value={formData.year}
                onChange={handleInputChange}
                required
                className='w-full border rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>
                Student Name
              </label>
              <input
                type='text'
                name='student_name'
                value={formData.student_name}
                onChange={handleInputChange}
                required
                placeholder="Enter student's full name"
                className='w-full border rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
              />
            </div>
            <div>
              <label className='block text-sm font-medium mb-1 dark:text-gray-300'>Gender</label>
              <select
                name='gender'
                value={formData.gender}
                onChange={handleInputChange}
                required
                className='w-full border rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
              >
                <option value=''>Select gender</option>
                <option value='Male'>Male</option>
                <option value='Female'>Female</option>
              </select>
            </div>
          </div>
        </section>

        {/* Template Selection */}
        <section>
          <h2 className=' text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4'>
            Letter Template
            {formData.class && (
              <span className='text-sm mt-1 ml-2 text-green-600 dark:text-green-400'>
                ({templates.find((t) => t.id === formData.template_id)?.name} template recommended)
              </span>
            )}
          </h2>

          <select
            name='template_id'
            value={formData.template_id}
            onChange={handleInputChange}
            required
            className='w-full border rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </section>

        {/* Parent Info */}
        <section>
          <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-200 mb-4'>
            Parent / Guardian Information
          </h2>
          <div className='grid md:grid-cols-2 gap-4'>
            <input
              type='text'
              name='parent_guardian_name'
              value={formData.parent_guardian_name}
              onChange={handleInputChange}
              placeholder='Parent/Guardian Name'
              required
              className='border rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
            />
            <input
              type='tel'
              name='phone_number'
              value={formData.phone_number}
              onChange={handleInputChange}
              placeholder='Phone Number'
              required
              className='border rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
            />
          </div>
          <textarea
            name='address'
            value={formData.address}
            onChange={handleInputChange}
            placeholder='Address'
            rows={3}
            required
            className='w-full mt-3 border rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
          />
        </section>

        {/* Buttons */}
        <div className='flex justify-end gap-3 pt-4 border-t border-gray-300 dark:border-gray-600'>
          <button
            type='button'
            onClick={() => navigate("/")}
            className='border border-gray-400 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700'
          >
            Cancel
          </button>
          <button
            type='submit'
            disabled={loading}
            className='flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:opacity-50'
          >
            {loading ? (
              <>
                <svg
                  className='animate-spin h-5 w-5 text-white'
                  xmlns='http://www.w3.org/2000/svg'
                  fill='none'
                  viewBox='0 0 24 24'
                >
                  <circle
                    className='opacity-25'
                    cx='12'
                    cy='12'
                    r='10'
                    stroke='currentColor'
                    strokeWidth='4'
                  ></circle>
                  <path
                    className='opacity-75'
                    fill='currentColor'
                    d='M4 12a8 8 0 018-8v8H4z'
                  ></path>
                </svg>
                Creating Admission...
              </>
            ) : (
              "Create Admission & Generate Letter"
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdmissionForm;
