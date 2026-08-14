import { useCallback, useSyncExternalStore } from "react";
import { BANK_ACCOUNTS, type BankAccountDetail } from "../data/bankAccountsData";
import { formatClockTime, formatDDMMMYY, mockNow } from "../utils/mockDates";

type ConnectedAccountsState = {
  connectedAccountIds: string[];
  lastSyncedAtByAccountId: Record<string, string>;
};

let connectedAccountsState: ConnectedAccountsState = {
  connectedAccountIds: BANK_ACCOUNTS.map((account) => account.id),
  lastSyncedAtByAccountId: {},
};

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return connectedAccountsState;
}

function formatLastSyncedAt(date: Date): string {
  return `${formatDDMMMYY(date)}, ${formatClockTime(date.getHours(), date.getMinutes())}`;
}

function withLastSyncedAt(account: BankAccountDetail, lastSyncedAtByAccountId: Record<string, string>) {
  const lastSyncedAt = lastSyncedAtByAccountId[account.id] ?? account.lastSyncedAt;
  return lastSyncedAt === account.lastSyncedAt ? account : { ...account, lastSyncedAt };
}

/** PROTOTYPE: connected bank accounts for settings — session-only. */
export function useConnectedBankAccounts() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const accounts = BANK_ACCOUNTS
    .filter((account) => state.connectedAccountIds.includes(account.id))
    .map((account) => withLastSyncedAt(account, state.lastSyncedAtByAccountId));

  const disconnectAccount = useCallback((accountId: string) => {
    connectedAccountsState = {
      connectedAccountIds: connectedAccountsState.connectedAccountIds.filter((id) => id !== accountId),
      lastSyncedAtByAccountId: Object.fromEntries(
        Object.entries(connectedAccountsState.lastSyncedAtByAccountId).filter(([id]) => id !== accountId),
      ),
    };
    emitChange();
  }, []);

  const refreshAccount = useCallback((accountId: string) => {
    connectedAccountsState = {
      ...connectedAccountsState,
      lastSyncedAtByAccountId: {
        ...connectedAccountsState.lastSyncedAtByAccountId,
        [accountId]: formatLastSyncedAt(mockNow()),
      },
    };
    emitChange();
  }, []);

  return {
    accounts,
    disconnectAccount,
    refreshAccount,
  };
}
