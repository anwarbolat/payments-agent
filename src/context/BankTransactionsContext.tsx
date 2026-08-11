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
  setBankTransactionStatus,
  updateBankTransactions,
  undoPostedBankTransaction,
  type BankAccountTransaction,
  type BankAccountTransactionStatus,
  type BankTransactionBulkUpdates,
  type BankTransactionPostUpdates,
} from "../data/bankAccountsData";

type BankTransactionsContextValue = {
  transactions: BankAccountTransaction[];
  postTransaction: (
    transactionId: string,
    updates?: BankTransactionPostUpdates,
  ) => void;
  undoTransaction: (transactionId: string) => void;
  setTransactionsStatus: (
    transactionIds: readonly string[],
    status: BankAccountTransactionStatus,
  ) => void;
  updateTransactions: (
    transactionIds: readonly string[],
    updates: BankTransactionBulkUpdates,
  ) => void;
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

  const setTransactionsStatus = useCallback((
    transactionIds: readonly string[],
    status: BankAccountTransactionStatus,
  ) => {
    setTransactions((current) => (
      setBankTransactionStatus(current, transactionIds, status)
    ));
  }, []);

  const updateTransactions = useCallback((
    transactionIds: readonly string[],
    updates: BankTransactionBulkUpdates,
  ) => {
    setTransactions((current) => (
      updateBankTransactions(current, transactionIds, updates)
    ));
  }, []);

  const value = useMemo<BankTransactionsContextValue>(() => ({
    transactions,
    postTransaction,
    setTransactionsStatus,
    updateTransactions,
    undoTransaction,
  }), [
    postTransaction,
    setTransactionsStatus,
    transactions,
    undoTransaction,
    updateTransactions,
  ]);

  return (
    <BankTransactionsContext.Provider value={value}>
      {children}
    </BankTransactionsContext.Provider>
  );
}

// Provider and hook intentionally share this private context for the prototype.
// eslint-disable-next-line react-refresh/only-export-components
export function useBankTransactions() {
  const context = useContext(BankTransactionsContext);
  if (!context) {
    throw new Error("useBankTransactions must be used within BankTransactionsProvider");
  }
  return context;
}
