import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { WELCOME_PERSONALISING_START_DELAY_MS } from "./welcomePersonalisingSteps";

export type WelcomeFormDraft = {
  selectedIntentIds: string[];
  description: string;
};

type WelcomeWizardContextValue = {
  companyConfirmed: boolean;
  confirmCompany: () => void;
  draft: WelcomeFormDraft;
  saveDraft: (nextDraft: WelcomeFormDraft) => void;
  personalisingActive: boolean;
  beginPersonalisation: () => void;
  endPersonalisation: () => void;
  postPersonalisationReveal: boolean;
  beginPostPersonalisationReveal: () => void;
  endPostPersonalisationReveal: () => void;
};

const WelcomeWizardContext = createContext<WelcomeWizardContextValue | null>(
  null,
);

const EMPTY_DRAFT: WelcomeFormDraft = {
  selectedIntentIds: [],
  description: "",
};

export function WelcomeWizardProvider({ children }: { children: ReactNode }) {
  const [companyConfirmed, setCompanyConfirmed] = useState(false);
  const [draft, setDraft] = useState<WelcomeFormDraft>(EMPTY_DRAFT);
  const [personalisingActive, setPersonalisingActive] = useState(false);
  const [postPersonalisationReveal, setPostPersonalisationReveal] = useState(false);
  const personalisationStartTimerRef = useRef<number>();

  useEffect(
    () => () => {
      if (personalisationStartTimerRef.current !== undefined) {
        window.clearTimeout(personalisationStartTimerRef.current);
      }
    },
    [],
  );

  const confirmCompany = useCallback(() => {
    setCompanyConfirmed(true);
  }, []);

  const saveDraft = useCallback((nextDraft: WelcomeFormDraft) => {
    setDraft(nextDraft);
  }, []);

  const beginPersonalisation = useCallback(() => {
    if (personalisationStartTimerRef.current !== undefined) {
      window.clearTimeout(personalisationStartTimerRef.current);
    }

    personalisationStartTimerRef.current = window.setTimeout(() => {
      personalisationStartTimerRef.current = undefined;
      setPersonalisingActive(true);
    }, WELCOME_PERSONALISING_START_DELAY_MS);
  }, []);

  const endPersonalisation = useCallback(() => {
    setPersonalisingActive(false);
  }, []);

  const beginPostPersonalisationReveal = useCallback(() => {
    setPostPersonalisationReveal(true);
  }, []);

  const endPostPersonalisationReveal = useCallback(() => {
    setPostPersonalisationReveal(false);
  }, []);

  const value = useMemo(
    () => ({
      companyConfirmed,
      confirmCompany,
      draft,
      saveDraft,
      personalisingActive,
      beginPersonalisation,
      endPersonalisation,
      postPersonalisationReveal,
      beginPostPersonalisationReveal,
      endPostPersonalisationReveal,
    }),
    [
      companyConfirmed,
      confirmCompany,
      draft,
      saveDraft,
      personalisingActive,
      beginPersonalisation,
      endPersonalisation,
      postPersonalisationReveal,
      beginPostPersonalisationReveal,
      endPostPersonalisationReveal,
    ],
  );

  return (
    <WelcomeWizardContext.Provider value={value}>
      {children}
    </WelcomeWizardContext.Provider>
  );
}

export function useWelcomeWizard() {
  const context = useContext(WelcomeWizardContext);
  if (!context) {
    throw new Error("useWelcomeWizard must be used within WelcomeWizardProvider");
  }
  return context;
}
