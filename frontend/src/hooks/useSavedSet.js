import { useState } from 'react';

function readIds(key) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export default function useSavedSet(key) {
  const [ids, setIds] = useState(() => readIds(key));

  const toggle = (id) => {
    setIds((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* private mode or a full disk — the button still reflects this visit */
      }
      return next;
    });
  };

  return [ids, toggle];
}
