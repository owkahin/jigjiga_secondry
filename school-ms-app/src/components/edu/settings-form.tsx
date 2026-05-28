"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "edumanage-settings";

type Settings = {
  emailAlerts: boolean;
  assignmentReminders: boolean;
  attendanceAlerts: boolean;
};

const defaults: Settings = {
  emailAlerts: true,
  assignmentReminders: true,
  attendanceAlerts: false,
};

export function SettingsForm() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setSettings({ ...defaults, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
  }, []);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((s) => ({ ...s, [key]: value }));
    setSaved(false);
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const toggles: { key: keyof Settings; label: string; desc: string }[] = [
    {
      key: "emailAlerts",
      label: "Email notifications",
      desc: "Receive updates about grades and fees",
    },
    {
      key: "assignmentReminders",
      label: "Assignment reminders",
      desc: "Notify me 24 hours before due dates",
    },
    {
      key: "attendanceAlerts",
      label: "Attendance alerts",
      desc: "Alert when attendance drops below 90%",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="edu-card divide-y divide-slate-100 overflow-hidden">
        {toggles.map(({ key, label, desc }) => (
          <label
            key={key}
            className="flex cursor-pointer items-center justify-between gap-4 px-4 py-4"
          >
            <div>
              <p className="font-medium text-slate-900">{label}</p>
              <p className="text-xs text-slate-500">{desc}</p>
            </div>
            <input
              type="checkbox"
              checked={settings[key]}
              onChange={(e) => update(key, e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-edu-navy focus:ring-edu-navy"
            />
          </label>
        ))}
      </div>
      <button
        type="button"
        onClick={save}
        className="w-full rounded-xl bg-edu-navy py-3 text-sm font-bold text-white"
      >
        {saved ? "Saved!" : "Save preferences"}
      </button>
      <p className="text-center text-xs text-slate-400">
        Preferences are stored on this device only.
      </p>
    </div>
  );
}
