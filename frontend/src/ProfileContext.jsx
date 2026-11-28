import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { useTheme } from "./ThemeContext";

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const { setTheme } = useTheme();
  const [profile, setProfile] = useState(null);

  const reload = useCallback(() => {
    return api.profile().then((p) => {
      setProfile(p);
      return p;
    }).catch(() => null);
  }, []);

  // load once, and use the theme saved in the account
  useEffect(() => {
    reload().then((p) => {
      if (p && p.theme) setTheme(p.theme);
    });
  }, [reload]);

  async function update(changes) {
    const saved = await api.updateProfile(changes);
    setProfile(saved);
    return saved;
  }

  function changeTheme(value) {
    setTheme(value);
    api.updateProfile({ theme: value }).then(setProfile).catch(() => {});
  }

  return (
    <ProfileContext.Provider value={{ profile, reload, update, changeTheme }}>
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => useContext(ProfileContext);