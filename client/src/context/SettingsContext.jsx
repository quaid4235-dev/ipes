import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client.js';

const SettingsContext = createContext({ settings: {}, hours: [], whatsappLink: '', loaded: false });

export function SettingsProvider({ children }) {
  const [state, setState] = useState({ settings: {}, hours: [], whatsappLink: '', loaded: false });
  useEffect(() => {
    api.get('/settings').then((data) => setState({ ...data, loaded: true })).catch(() => setState((s) => ({ ...s, loaded: true })));
  }, []);
  return <SettingsContext.Provider value={state}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
