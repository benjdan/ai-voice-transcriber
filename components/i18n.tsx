import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

const LANGUAGE_STORAGE_KEY = 'voice-notes-language';

const translations = {
  en: {
    appTitle: 'Voice Notes',
    newRecording: 'New Recording',
    editNote: 'Edit Note',
    changeLanguage: 'Change language',
    languageName: 'Filipino',
    recordingNotSupported: 'Recording is not supported on web',
    permissionNotGranted: 'Microphone permission was not granted',
    emptyNotes: 'No notes yet',
    emptyNotesHint: 'Record a voice note to get started.',
    transcriptionPlaceholder: 'Your transcription will appear here...',
    noTranscription: 'No transcription was returned. Try recording again.',
    transcriptionFailed: 'Transcription failed. Check your connection and try again.',
    loading: 'Transcribing audio...',
    saveTranscription: 'Save transcription',
    notePlaceholder: 'Note content...',
    updateNote: 'Update note',
    deleteNote: 'Delete note',
    changesSaved: 'Changes saved',
    changesSavedDescription: 'Your changes have been saved.',
    noteDeleted: 'Note deleted',
    noteDeletedDescription: 'Your note has been deleted.',
    startRecording: 'Start recording',
    stopRecording: 'Stop recording',
  },
  fil: {
    appTitle: 'Mga tala sa boses',
    newRecording: 'Bagong recording',
    editNote: 'I-edit ang tala',
    changeLanguage: 'Palitan ang wika',
    languageName: 'English',
    recordingNotSupported: 'Hindi maaaring mag-record sa web',
    permissionNotGranted: 'Hindi pinahintulutan ang mikropono',
    emptyNotes: 'Wala pang tala',
    emptyNotesHint: 'Mag-record ng tala sa boses para makapagsimula.',
    transcriptionPlaceholder: 'Lalabas dito ang iyong transcription...',
    noTranscription: 'Walang nabuong transcription. Subukang mag-record ulit.',
    transcriptionFailed: 'Hindi nagawa ang transcription. Suriin ang koneksyon at subukan ulit.',
    loading: 'Isinasalin ang audio sa text...',
    saveTranscription: 'I-save ang transcription',
    notePlaceholder: 'Nilalaman ng tala...',
    updateNote: 'I-update ang tala',
    deleteNote: 'I-delete ang tala',
    changesSaved: 'Na-save ang mga pagbabago',
    changesSavedDescription: 'Matagumpay na na-save ang iyong mga pagbabago.',
    noteDeleted: 'Na-delete ang tala',
    noteDeletedDescription: 'Matagumpay na na-delete ang iyong tala.',
    startRecording: 'Simulan ang pagre-record',
    stopRecording: 'Itigil ang pagre-record',
  },
} as const;

export type AppLanguage = keyof typeof translations;
export type TranslationKey = keyof typeof translations.en;

interface I18nContextValue {
  language: AppLanguage;
  isReady: boolean;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getDeviceLanguage(): AppLanguage {
  const languageCode = getLocales()[0]?.languageCode?.toLowerCase();
  return languageCode === 'fil' || languageCode === 'tl' ? 'fil' : 'en';
}

async function readSavedLanguage(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof localStorage === 'undefined'
      ? null
      : localStorage.getItem(LANGUAGE_STORAGE_KEY);
  }
  return AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
}

async function saveLanguage(language: AppLanguage): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    }
    return;
  }
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setCurrentLanguage] = useState<AppLanguage>(getDeviceLanguage);
  const [isReady, setIsReady] = useState(false);
  const userChangedLanguage = useRef(false);

  useEffect(() => {
    let isMounted = true;

    void readSavedLanguage()
      .then((savedLanguage) => {
        if (
          isMounted &&
          !userChangedLanguage.current &&
          (savedLanguage === 'en' || savedLanguage === 'fil')
        ) {
          setCurrentLanguage(savedLanguage);
        }
      })
      .catch((error: unknown) => {
        console.warn('Could not load the saved language preference', error);
      })
      .finally(() => {
        if (isMounted) {
          setIsReady(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const t = (key: TranslationKey) => translations[language][key];

  return (
    <I18nContext.Provider value={{ language, isReady, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}