"use client";

import React, { createContext, useContext } from "react";

type Dictionary = any; // En un proyecto real, podrías tipar el diccionario estrictamente

interface LanguageContextProps {
  dictionary: Dictionary;
  locale: string;
}

const LanguageContext = createContext<LanguageContextProps | null>(null);

export const LanguageProvider = ({
  children,
  dictionary,
  locale,
}: {
  children: React.ReactNode;
  dictionary: Dictionary;
  locale: string;
}) => {
  return (
    <LanguageContext.Provider value={{ dictionary, locale }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  
  // Función auxiliar para obtener textos anidados usando notación de puntos (ej: "nav.buy")
  const t = (key: string): string => {
    const keys = key.split(".");
    let value = context.dictionary;
    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        return key; // Fallback: devuelve la llave si no encuentra el texto
      }
    }
    return value as unknown as string;
  };

  return { t, locale: context.locale };
};
