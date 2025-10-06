import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

export interface Student {
  id: string;
  admission_number: string;
  student_name: string;
  class: string;
  year: string;
  gender: string;
  parent_guardian_name: string;
  address: string;
  phone_number: string;
  created_at: string;
  created_by: string;
}

export const useStudents = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth(); // 📦 Fetch all students

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to load students");
    } finally {
      setLoading(false);
    }
  }; // ➕ Add a new student

  const addStudent = async (studentData: Omit<Student, "id" | "created_at" | "created_by">) => {
    if (!user) return;

    try {
      // 🧹 Remove any non-database fields (like template_id from form data)
      const { template_id, ...cleanData } = studentData as any;

      const { data, error } = await supabase
        .from("students")
        .insert({
          ...cleanData,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      setStudents((prev) => [data, ...prev]);
      toast.success("Student added successfully!");
      return data;
    } catch (error) {
      console.error("Error adding student:", error);
      toast.error("Failed to add student");
      throw error;
    }
  }; // ✏️ Update student info (Keeping the robust version)

  const updateStudent = async (
    id: string,
    studentData: Partial<Omit<Student, "id" | "created_at" | "created_by">>,
  ) => {
    try {
      const { data, error } = await supabase
        .from("students")
        .update(studentData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;

      setStudents((prev) => prev.map((student) => (student.id === id ? data : student)));
      toast.success("Student updated successfully!");
      return data;
    } catch (error) {
      console.error("Error updating student:", error);
      toast.error("Failed to update student");
      throw error;
    }
  }; // ❌ Delete a student

  const deleteStudent = async (id: string) => {
    try {
      const { error } = await supabase.from("students").delete().eq("id", id);

      if (error) throw error;

      setStudents((prev) => prev.filter((student) => student.id !== id));
      toast.success("Student deleted successfully! 🗑️");
    } catch (error) {
      console.error("Error deleting student:", error);
      toast.error("Failed to delete student");
      throw error;
    }
  }; // 🆕 Generate a unique admission number

  // NOTE: The second, duplicate updateStudent function has been removed.

  const generateAdmissionNumber = async (year: string, className: string): Promise<string> => {
    try {
      const { data, error } = await supabase
        .from("students")
        .select("admission_number")
        .like("admission_number", `${year}${className.toUpperCase()}%`)
        .order("admission_number", { ascending: false })
        .limit(1);

      if (error) throw error;

      let nextNumber = 1;
      if (data && data.length > 0) {
        const lastNumber = data[0].admission_number;
        // Assuming admission number format is YEARCLASSNNN (e.g., 2025PRIMARY001)
        const numberPart = lastNumber.slice(-3);
        nextNumber = parseInt(numberPart) + 1;
      }

      return `${year}${className.toUpperCase()}${nextNumber.toString().padStart(3, "0")}`;
    } catch (error) {
      console.error("Error generating admission number:", error); // Fallback to timestamp-based number
      return `${year}${className.toUpperCase()}${Date.now().toString().slice(-3)}`;
    }
  }; // 🚀 Load on mount

  useEffect(() => {
    fetchStudents();
  }, []);

  return {
    students,
    loading,
    addStudent,
    updateStudent, // Corrected to be listed only once
    deleteStudent,
    generateAdmissionNumber,
    refetch: fetchStudents,
  };
};
