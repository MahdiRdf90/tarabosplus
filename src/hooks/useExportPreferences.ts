import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'taraboss_export_preferences';

export interface ExportPreferences {
  users?: string[];
  opportunities?: string[];
  bookings?: string[];
  enrollments?: string[];
}

export function useExportPreferences() {
  const [preferences, setPreferences] = useState<ExportPreferences>({});

  // Load preferences from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setPreferences(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load export preferences:', error);
    }
  }, []);

  // Save preferences for a specific tab
  const savePreferences = useCallback((tabKey: keyof ExportPreferences, columns: string[]) => {
    setPreferences(prev => {
      const updated = { ...prev, [tabKey]: columns };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Failed to save export preferences:', error);
      }
      return updated;
    });
  }, []);

  // Get preferences for a specific tab
  const getPreferences = useCallback((tabKey: keyof ExportPreferences): string[] | undefined => {
    return preferences[tabKey];
  }, [preferences]);

  // Clear preferences for a specific tab
  const clearPreferences = useCallback((tabKey: keyof ExportPreferences) => {
    setPreferences(prev => {
      const updated = { ...prev };
      delete updated[tabKey];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Failed to clear export preferences:', error);
      }
      return updated;
    });
  }, []);

  return {
    preferences,
    savePreferences,
    getPreferences,
    clearPreferences,
  };
}
