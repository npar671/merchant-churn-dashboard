'use client';

import { useMerchantStore } from '@/store/useMerchantStore';
import { useIsMounted } from '@/hooks/useIsMounted';
import { 
  Sun, 
  Moon, 
  RefreshCw, 
  Download, 
  Upload, 
  Trash2, 
  AlertOctagon,
  CheckCircle,
  FileJson
} from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const isMounted = useIsMounted();
  const merchants = useMerchantStore((state) => state.merchants);
  const settings = useMerchantStore((state) => state.settings);
  const setSettings = useMerchantStore((state) => state.setSettings);
  const resetSeedData = useMerchantStore((state) => state.resetSeedData);
  const clearAllData = useMerchantStore((state) => state.clearAllData);
  const importMerchants = useMerchantStore((state) => state.importMerchants);

  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  if (!isMounted) {
    return <div className="h-96 w-full rounded-xl border border-border bg-card animate-pulse" />;
  }

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleThemeChange = (theme: 'light' | 'dark') => {
    setSettings({ theme });
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    showNotification('success', `Theme switched to ${theme} mode.`);
  };

  // Export database to JSON
  const handleExportJSON = () => {
    try {
      const dataStr = JSON.stringify(merchants, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.download = `merchant_churn_cohort_${dateStr}.json`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      showNotification('success', 'JSON export completed successfully.');
    } catch (err) {
      showNotification('error', 'Export failed: unexpected error.');
    }
  };

  // Import JSON File
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        
        if (!Array.isArray(parsed)) {
          showNotification('error', 'Import failed: file content must be a JSON array of merchants.');
          return;
        }

        // Quick structural type validation
        const isValid = parsed.every((item) => item && typeof item === 'object' && 'merchantName' in item);
        if (!isValid) {
          showNotification('error', 'Import failed: missing required "merchantName" field in records.');
          return;
        }

        importMerchants(parsed);
        showNotification('success', `Successfully imported and enriched ${parsed.length} merchants.`);
      } catch (err) {
        showNotification('error', 'Import failed: invalid JSON formatting.');
      }
    };
    reader.readAsText(file);
    // Reset file input value
    e.target.value = '';
  };

  const handleResetData = () => {
    if (confirm('Revert all changes and restore the 40 original seed merchants?')) {
      resetSeedData();
      showNotification('success', 'Sample database reset to initial seed values.');
    }
  };

  const handleResetLocalStorage = () => {
    if (confirm('Warning: This will purge all LocalStorage keys and refresh the application. Continue?')) {
      localStorage.clear();
      showNotification('success', 'Purging cache. Reloading...');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div>
        <h2 className="text-xl font-extrabold text-foreground tracking-tight">
          System Settings & Data Utility
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Configure appearance, backup cohort records, or restore sample databases.
        </p>
      </div>

      {/* Dynamic Notifications */}
      {notification && (
        <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all ${
          notification.type === 'success' 
            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
            : 'bg-red-500/10 text-red-500 border-red-500/20'
        }`}>
          {notification.type === 'success' ? <CheckCircle size={16} /> : <AlertOctagon size={16} />}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Visual Settings */}
        <div className="premium-card p-6 border border-border bg-card space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Visual Theme Mode</h3>
            <p className="text-xs text-muted-foreground">Select user interface display preference</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleThemeChange('light')}
              className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all ${
                settings.theme === 'light'
                  ? 'border-primary bg-primary/5 text-primary shadow-xs'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              <Sun size={24} />
              <span className="text-xs font-bold">Light Palette</span>
            </button>

            <button
              onClick={() => handleThemeChange('dark')}
              className={`flex flex-col items-center gap-3 p-4 rounded-2xl border transition-all ${
                settings.theme === 'dark'
                  ? 'border-primary bg-primary/5 text-primary shadow-xs'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              <Moon size={24} />
              <span className="text-xs font-bold">Dark Slate Mode</span>
            </button>
          </div>
        </div>

        {/* JSON Backup Settings */}
        <div className="premium-card p-6 border border-border bg-card space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Database Backup & Portability</h3>
            <p className="text-xs text-muted-foreground">Export data or import custom files</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Export */}
            <button
              onClick={handleExportJSON}
              className="flex-1 flex h-10 items-center justify-center gap-2 border border-border bg-card hover:bg-accent text-xs font-semibold rounded-xl transition-all shadow-xs"
            >
              <Download size={14} className="text-muted" />
              <span>Export Cohort JSON</span>
            </button>

            {/* Import */}
            <label className="flex-1 flex h-10 items-center justify-center gap-2 border border-border bg-card hover:bg-accent text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer select-none">
              <Upload size={14} className="text-muted" />
              <span>Import Cohort JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
            </label>
          </div>

          <div className="p-3 border border-dashed border-border rounded-xl bg-accent/20 flex items-start gap-2">
            <FileJson size={16} className="text-indigo-500 mt-0.5" />
            <p className="text-[10px] text-muted-foreground leading-normal">
              Imported lists will run dynamically through the Churn Risk Engine to compute up-to-date scores.
            </p>
          </div>
        </div>

        {/* Dangerous Operations */}
        <div className="premium-card p-6 border border-border bg-card md:col-span-2 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-red-500 flex items-center gap-1.5">
              <AlertOctagon size={16} />
              System Diagnostics & Data Purging
            </h3>
            <p className="text-xs text-muted-foreground">Destructive actions affecting browser storage</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="p-4 border border-border rounded-2xl bg-accent/10 flex flex-col justify-between gap-4">
              <div>
                <h4 className="text-xs font-bold text-foreground">Reset Registry Seeds</h4>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Resets the current registry back to the original 40 mockup seeds. Useful for refreshing demonstrations.
                </p>
              </div>
              <button
                onClick={handleResetData}
                className="flex h-9 items-center justify-center gap-1.5 px-4 bg-primary/10 hover:bg-primary/20 text-primary text-xs font-semibold rounded-xl transition-all"
              >
                <RefreshCw size={14} />
                Reset Sample Data
              </button>
            </div>

            <div className="p-4 border border-border rounded-2xl bg-accent/10 flex flex-col justify-between gap-4">
              <div>
                <h4 className="text-xs font-bold text-red-500">Purge Storage State</h4>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Completely wipes all LocalStorage keys related to ChurnGuard, clearing configuration settings and cache.
                </p>
              </div>
              <button
                onClick={handleResetLocalStorage}
                className="flex h-9 items-center justify-center gap-1.5 px-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-semibold rounded-xl transition-all"
              >
                <Trash2 size={14} />
                Wipe LocalStorage
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
