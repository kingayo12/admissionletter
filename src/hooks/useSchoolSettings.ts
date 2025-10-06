import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

export interface SchoolSettings {
  id: string;
  school_name: string;
  school_logo: string | null;
  principal_name: string;
  school_address: string;
  contact_email: string;
  contact_phone: string;
  primary_signatory_name: string | null;
  primary_signature_url: string | null;
  secondary_signatory_name: string | null;
  secondary_signature_url: string | null;
  updated_at: string;
  updated_by: string;
}

export const useSchoolSettings = () => {
  const [settings, setSettings] = useState<SchoolSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase.from("school_settings").select("*").single();

      if (error && error.code !== "PGRST116") throw error;
      setSettings(data);
    } catch (error) {
      console.error("Error fetching school settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (
    newSettings: Omit<SchoolSettings, "id" | "updated_at" | "updated_by">,
  ) => {
    if (!user) return;

    try {
      let payload = {
        ...newSettings,
        updated_by: user.id,
      };

      let query = supabase.from("school_settings");

      // If settings exist → update
      if (settings?.id) {
        const { data, error } = await query.update(payload).eq("id", settings.id).select().single();

        if (error) throw error;
        setSettings(data);
      } else {
        // If no row exists → insert new one
        const { data, error } = await query.insert(payload).select().single();

        if (error) throw error;
        setSettings(data);
      }

      toast.success("Settings updated successfully!");
    } catch (error) {
      console.error("Error updating settings:", error);
      toast.error("Failed to update settings");
      throw error;
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    settings,
    loading,
    updateSettings,
  };
};
