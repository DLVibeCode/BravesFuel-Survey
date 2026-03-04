import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AthleteResponse } from '../types';

interface SurveyContextType {
  surveyData: Partial<AthleteResponse>;
  updateSurveyData: (section: keyof AthleteResponse, data: any) => void;
  submitSurvey: () => void;
}

const SurveyContext = createContext<SurveyContextType | undefined>(undefined);

export const SurveyProvider = ({ children }: { children: ReactNode }) => {
  const [surveyData, setSurveyData] = useState<Partial<AthleteResponse>>({});

  const updateSurveyData = (section: keyof AthleteResponse, data: any) => {
    setSurveyData(prev => ({
      ...prev,
      [section]: {
        ...(prev[section] as any),
        ...data
      }
    }));
  };

  const submitSurvey = async () => {
    try {
      await fetch('/api/surveys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(surveyData)
      });
      console.log('Survey Intel Secured in Backend Database.');
    } catch (error) {
      console.error('Submission failed', error);
    }
  };

  return (
    <SurveyContext.Provider value={{ surveyData, updateSurveyData, submitSurvey }}>
      {children}
    </SurveyContext.Provider>
  );
};

export const useSurvey = () => {
  const context = useContext(SurveyContext);
  if (context === undefined) {
    throw new Error('useSurvey must be used within a SurveyProvider');
  }
  return context;
};
