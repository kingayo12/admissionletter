// src/components/ThemeSwitcher.tsx
import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import { themes } from "../utils/themes";

const ThemeSwitcher: React.FC = () => {
  const { themeName, changeTheme } = useTheme();

  return (
    <div className='flex items-center gap-2'>
      <label className='text-text text-sm'>Theme:</label>
      <select
        value={themeName}
        onChange={(e) => changeTheme(e.target.value)}
        className='bg-bg border border-primary rounded-lg px-2 py-1 text-text'
      >
        {Object.keys(themes).map((key) => (
          <option key={key} value={key}>
            {themes[key].name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ThemeSwitcher;
