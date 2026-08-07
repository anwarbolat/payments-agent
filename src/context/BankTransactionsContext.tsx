import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  BANK_ACCOUNTS,
  postBankTransaction,
  undoPostedBankTransaction,
  type BankAccountTransaction,
  type BankTransactionPostUpdates,
} from "../data/bankAccountsData";

type BankTransactionsContextValue = {
  transactions: BankAccountTransaction[];
  postTransaction: (
    transactionId: string,
    updates?: BankTransactionPostUpdates,
  ) => void;
  undoTransaction: (transactionId: string) => void;
};

const BankTransactionsContext = createContext<BankTransactionsContextValue | null>(null);

/**
 * Shared prototype bank feed. Banking and Copilot both write here so moving a
 * transaction between Pending and Posted is reflected across routes.
 */
export function BankTransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<BankAccountTransaction[]>(() =>
    BANK_ACCOUNTS.flatMap((account) => account.transactions),
  );

  const postTransaction = useCallback((
    transactionId: string,
    updates?: BankTransactionPostUpdates,
  ) => {
    setTransactions((current) => postBankTransaction(current, transactionId, updates));
  }, []);

  const undoTransaction = useCallback((transactionId: string) => {
    setTransactions((current) => undoPostedBankTransaction(current, transactionId));
  }, []);

  const value = useMemo<BankTransactionsContextValue>(() => ({
    transactions,
    postTransaction,
    undoTransaction,
  }), [postTransaction, transactions, undoTransaction]);

  return (
    <BankTransactionsContext.Provider value={value}>
      {children}
    </BankTransactionsContext.Provider>
  );
}

export function useBankTransactions() {
  const context = useContext(BankTransactionsContext);
  if (!context) {
    throw new Error("useBankTransactions must be used within BankTransactionsProvider");
  }
  return context;
}
