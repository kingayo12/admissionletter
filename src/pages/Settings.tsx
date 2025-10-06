import React, { useState, useEffect } from "react";
import { useSchoolSettings } from "../hooks/useSchoolSettings";
import { Save as SaveIcon, School as SchoolIcon, Upload as UploadIcon } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "../lib/supabase";

const Settings: React.FC = () => {
  const { settings, loading, updateSettings } = useSchoolSettings();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    school_name: "",
    principal_name: "",
    school_address: "",
    contact_email: "",
    contact_phone: "",
    school_logo: "",
    primary_signatory_name: "",
    primary_signature_url: "",
    secondary_signatory_name: "",
    secondary_signature_url: "",
  });

  // Load settings into local state
  useEffect(() => {
    if (settings) {
      setFormData({
        school_name: settings.school_name || "",
        principal_name: settings.principal_name || "",
        school_address: settings.school_address || "",
        contact_email: settings.contact_email || "",
        contact_phone: settings.contact_phone || "",
        school_logo: settings.school_logo || "",
        primary_signatory_name: settings.primary_signatory_name || "",
        primary_signature_url: settings.primary_signature_url || "",
        secondary_signatory_name: settings.secondary_signatory_name || "",
        secondary_signature_url: settings.secondary_signature_url || "",
      });
    }
  }, [settings]);

  // Handle text input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle file upload for signature or logo
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `signatures/${fieldName}-${Date.now()}.${fileExt}`;

      const { error } = await supabase.storage.from("school-assets").upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage.from("school-assets").getPublicUrl(filePath);
      const publicUrl = publicUrlData.publicUrl;

      setFormData((prev) => ({
        ...prev,
        [fieldName]: publicUrl,
      }));

      toast.success("File uploaded successfully!");
    } catch (err) {
      console.error("Error uploading file:", err);
      toast.error("Failed to upload file");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await updateSettings(formData);
      toast.success("Settings updated successfully!");
    } catch (error) {
      console.error("Error updating settings:", error);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div>
        <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>School Settings</h1>
        <p className='text-gray-600 dark:text-gray-400'>
          Configure your school information and admission letter templates
        </p>
      </div>

      {/* Settings Form */}
      <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700'>
        <form onSubmit={handleSubmit} className='p-6 space-y-6'>
          {/* Basic School Info */}
          <div>
            <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-4 flex items-center'>
              <SchoolIcon className='w-5 h-5 mr-2 text-blue-600 dark:text-blue-400' />
              Basic School Information
            </h3>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label htmlFor='school_name' className='block text-sm font-medium mb-2'>
                  School Name *
                </label>
                <input
                  type='text'
                  id='school_name'
                  name='school_name'
                  required
                  value={formData.school_name}
                  onChange={handleInputChange}
                  className='w-full p-3 rounded-lg border dark:bg-gray-700'
                />
              </div>

              <div>
                <label htmlFor='principal_name' className='block text-sm font-medium mb-2'>
                  Principal Name (Secondary)
                </label>
                <input
                  type='text'
                  id='principal_name'
                  name='principal_name'
                  value={formData.principal_name}
                  onChange={handleInputChange}
                  className='w-full p-3 rounded-lg border dark:bg-gray-700'
                />
              </div>

              <div className='md:col-span-2'>
                <label htmlFor='school_address' className='block text-sm font-medium mb-2'>
                  School Address *
                </label>
                <textarea
                  id='school_address'
                  name='school_address'
                  rows={3}
                  required
                  value={formData.school_address}
                  onChange={handleInputChange}
                  className='w-full p-3 rounded-lg border dark:bg-gray-700'
                />
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div>
              <label className='block text-sm font-medium mb-2'>Contact Email *</label>
              <input
                type='email'
                name='contact_email'
                required
                value={formData.contact_email}
                onChange={handleInputChange}
                className='w-full p-3 rounded-lg border dark:bg-gray-700'
              />
            </div>
            <div>
              <label className='block text-sm font-medium mb-2'>Contact Phone *</label>
              <input
                type='tel'
                name='contact_phone'
                required
                value={formData.contact_phone}
                onChange={handleInputChange}
                className='w-full p-3 rounded-lg border dark:bg-gray-700'
              />
            </div>
          </div>

          {/* Branding */}
          {/* Branding */}
          <div>
            <h3 className='text-lg font-medium mb-4'>Branding (Optional)</h3>
            <div className='bg-gray-50 dark:bg-gray-700 p-4 rounded-lg'>
              <label className='block text-sm font-medium mb-2'>School Logo</label>
              <input
                type='file'
                accept='image/*'
                onChange={(e) => handleFileUpload(e, "school_logo")}
                className='w-full p-3 rounded-lg border dark:bg-gray-800'
              />

              {formData.school_logo && (
                <img
                  src={formData.school_logo}
                  alt='School Logo'
                  className='h-20 mt-3 object-contain'
                />
              )}
            </div>
          </div>

          {/* Signature Section */}
          <div>
            <h3 className='text-lg font-medium mb-4'>Signatory Details</h3>

            {/* Primary */}
            <div className='bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6'>
              <h4 className='font-semibold mb-3'>Primary Section</h4>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                  <label className='block text-sm font-medium mb-2'>Name</label>
                  <input
                    type='text'
                    name='primary_signatory_name'
                    value={formData.primary_signatory_name}
                    onChange={handleInputChange}
                    className='w-full p-3 rounded-lg border dark:bg-gray-800'
                    placeholder='e.g. Mrs. Jane Doe'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium mb-2'>Signature Image</label>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={(e) => handleFileUpload(e, "primary_signature_url")}
                    className='w-full p-3 rounded-lg border dark:bg-gray-800'
                  />
                  {formData.primary_signature_url && (
                    <img
                      src={formData.primary_signature_url}
                      alt='Primary Signature'
                      className='h-16 mt-2 object-contain'
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Secondary */}
            <div className='bg-gray-50 dark:bg-gray-700 p-4 rounded-lg'>
              <h4 className='font-semibold mb-3'>Secondary Section</h4>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                  <label className='block text-sm font-medium mb-2'>Name</label>
                  <input
                    type='text'
                    name='secondary_signatory_name'
                    value={formData.secondary_signatory_name}
                    onChange={handleInputChange}
                    className='w-full p-3 rounded-lg border dark:bg-gray-800'
                    placeholder='e.g. Mr. John Smith'
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium mb-2'>Signature Image</label>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={(e) => handleFileUpload(e, "secondary_signature_url")}
                    className='w-full p-3 rounded-lg border dark:bg-gray-800'
                  />
                  {formData.secondary_signature_url && (
                    <img
                      src={formData.secondary_signature_url}
                      alt='Secondary Signature'
                      className='h-16 mt-2 object-contain'
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className='flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700'>
            <button
              type='submit'
              disabled={saving}
              className='inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition'
            >
              <SaveIcon className='w-5 h-5 mr-2' />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
