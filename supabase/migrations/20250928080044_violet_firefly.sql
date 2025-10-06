/*
  # School Admission Management System Schema

  1. New Tables
    - `students`
      - `id` (uuid, primary key)
      - `admission_number` (text, unique)
      - `student_name` (text)
      - `class` (text)
      - `year` (text)
      - `gender` (text)
      - `parent_guardian_name` (text)
      - `address` (text)
      - `phone_number` (text)
      - `created_at` (timestamp)
      - `created_by` (uuid, foreign key to auth.users)

    - `admission_letters`
      - `id` (uuid, primary key)
      - `student_id` (uuid, foreign key to students)
      - `letter_content` (text)
      - `generated_at` (timestamp)
      - `generated_by` (uuid, foreign key to auth.users)
      - `status` (text)

    - `school_settings`
      - `id` (uuid, primary key)
      - `school_name` (text)
      - `school_logo` (text, nullable)
      - `principal_name` (text)
      - `school_address` (text)
      - `contact_email` (text)
      - `contact_phone` (text)
      - `updated_at` (timestamp)
      - `updated_by` (uuid, foreign key to auth.users)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their data
*/

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admission_number text UNIQUE NOT NULL,
  student_name text NOT NULL,
  class text NOT NULL,
  year text NOT NULL,
  gender text NOT NULL,
  parent_guardian_name text NOT NULL,
  address text NOT NULL,
  phone_number text NOT NULL,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create admission_letters table
CREATE TABLE IF NOT EXISTS admission_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  letter_content text NOT NULL,
  generated_at timestamptz DEFAULT now(),
  generated_by uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  status text DEFAULT 'generated'
);

-- Create school_settings table
CREATE TABLE IF NOT EXISTS school_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_name text NOT NULL DEFAULT 'Your School Name',
  school_logo text,
  principal_name text NOT NULL DEFAULT 'Principal Name',
  school_address text NOT NULL DEFAULT 'School Address',
  contact_email text NOT NULL DEFAULT 'contact@school.edu',
  contact_phone text NOT NULL DEFAULT '+1 234 567 8900',
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Enable Row Level Security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE admission_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for students table
CREATE POLICY "Users can read all students"
  ON students
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert students"
  ON students
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update students they created"
  ON students
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- Create policies for admission_letters table
CREATE POLICY "Users can read all admission letters"
  ON admission_letters
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert admission letters"
  ON admission_letters
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = generated_by);

CREATE POLICY "Users can update admission letters they generated"
  ON admission_letters
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = generated_by)
  WITH CHECK (auth.uid() = generated_by);

-- Create policies for school_settings table
CREATE POLICY "Users can read school settings"
  ON school_settings
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert school settings"
  ON school_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = updated_by);

CREATE POLICY "Users can update school settings"
  ON school_settings
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (auth.uid() = updated_by);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_students_admission_number ON students(admission_number);
CREATE INDEX IF NOT EXISTS idx_students_created_at ON students(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_students_year_class ON students(year, class);
CREATE INDEX IF NOT EXISTS idx_admission_letters_student_id ON admission_letters(student_id);
CREATE INDEX IF NOT EXISTS idx_admission_letters_generated_at ON admission_letters(generated_at DESC);