import { useMemo, useRef, useState, type Ref } from "react";
import {
  ActionPopover,
  ActionPopoverItem,
} from "carbon-react/lib/components/action-popover";
import { IconDots, IconFolder, IconPlus, IconSearch, IconStar, IconStarFilled, IconUsers } from "@tabler/icons-react";
import { NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { getAccountantClientLandingPath } from "../../data/accountantClientToolsData";
import { getAppIdForPath } from "../../data/globalNavigation";
import { PRODUCT_SHELL_ROUTES } from "../../data/productShellNav";
import {
  ACCOUNTANT_CLIENT_FOLDERS,
  ACCOUNTANT_CLIENT_FOLDER_DELETE_LABEL,
  ACCOUNTANT_CLIENT_FOLDER_EMPTY_COPY,
  ACCOUNTANT_CLIENT_FOLDER_NAME_LABEL,
  ACCOUNTANT_CLIENT_FOLDER_RENAME_LABEL,
  ACCOUNTANT_CLIENT_FOLDERS_HEADING,
  ACCOUNTANT_CLIENTS,
  ACCOUNTANT_CLIENTS_BACK_LABEL,
  ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY,
  ACCOUNTANT_CLIENTS_ADD_LABEL,
  createNamedAccountantClientFolder,
  findAccountantClient,
  getAccountantClientsInFolder,
  removeAccountantClientFolder,
  renameAccountantClientFolder,
  type AccountantClient,
  type AccountantClientFolder,
} from "../../data/accountantClientsData";
import { useAskSageCopilot } from "../../hooks/useAskSageCopilot";
import { useNavigationPreferences } from "../../hooks/useNavigationPreferences";
import GlobalNavigationV2ClientActionsPanel from "./GlobalNavigationV2ClientActionsPanel";
import ShellIcon from "./ShellIcon";

type GlobalNavigationV2ClientsPanelProps = {
  disabled?: boolean;
};

function ClientRow({
  client,
  isActive,
  isStarred,
  disabled,
  onSelect,
  onToggleStar,
}: {
  client: AccountantClient;
  isActive: boolean;
  isStarred: boolean;
  disabled?: boolean;
  onSelect: (clientId: string) => void;
  onToggleStar: (clientId: string) => void;
}) {
  const starLabel = isStarred ? `Unstar ${client.name}` : `Star ${client.name}`;

  return (
    <li
      className={`global-navigation-v2__client-row${
        isActive ? " global-navigation-v2__client-row--active" : ""
      }`}
    >
      <button
        type="button"
        className="global-navigation-v2__client-item"
        aria-current={isActive ? "true" : undefined}
        disabled={disabled}
        onClick={() => onSelect(client.id)}
      >
        <span className="global-navigation-v2__client-name">{client.name}</span>
      </button>
      <button
        type="button"
        className={`global-navigation-v2__client-star${
          isStarred ? " global-navigation-v2__client-star--starred" : ""
        }`}
        aria-label={starLabel}
        aria-pressed={isStarred}
        disabled={disabled}
        onClick={(event) => {
          event.stopPropagation();
          onToggleStar(client.id);
        }}
      >
        <ShellIcon icon={isStarred ? IconStarFilled : IconStar} size={16} />
      </button>
    </li>
  );
}

function FolderOverflowMenu({
  folderName,
  disabled,
  onRename,
  onDelete,
}: {
  folderName: string;
  disabled?: boolean;
  onRename: () => void;
  onDelete: () => void;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div
      className={`global-navigation-v2__folder-menu${
        isMenuOpen ? " global-navigation-v2__folder-menu--open" : ""
      }`}
    >
      <ActionPopover
        aria-label={`More actions for ${folderName}`}
        placement="bottom"
        onOpen={() => setIsMenuOpen(true)}
        onClose={() => setIsMenuOpen(false)}
        renderButton={({ tabIndex, "data-element": dataElement, ariaAttributes }) => {
          const {
            "aria-expanded": ariaExpanded,
            "aria-haspopup": ariaHasPopup,
            ...restAria
          } = ariaAttributes;

          return (
            <button
              type="button"
              className="global-navigation-v2__folder-menu-button"
              tabIndex={tabIndex}
              data-element={dataElement}
              aria-haspopup={ariaHasPopup as "true"}
              aria-expanded={ariaExpanded === "true"}
              disabled={disabled}
              {...restAria}
            >
              <ShellIcon icon={IconDots} size={16} />
            </button>
          );
        }}
      >
        <ActionPopoverItem onClick={onRename}>{ACCOUNTANT_CLIENT_FOLDER_RENAME_LABEL}</ActionPopoverItem>
        <ActionPopoverItem onClick={onDelete}>{ACCOUNTANT_CLIENT_FOLDER_DELETE_LABEL}</ActionPopoverItem>
      </ActionPopover>
    </div>
  );
}

function FolderRow({
  folder,
  isOpen,
  isSelected,
  disabled,
  starredClientIds,
  onToggle,
  onRename,
  onDelete,
  onSelectClient,
  onToggleStar,
}: {
  folder: AccountantClientFolder;
  isOpen: boolean;
  isSelected: boolean;
  disabled?: boolean;
  starredClientIds: ReadonlySet<string>;
  onToggle: (folderId: string) => void;
  onRename: (folder: AccountantClientFolder) => void;
  onDelete: (folderId: string) => void;
  onSelectClient: (clientId: string) => void;
  onToggleStar: (clientId: string) => void;
}) {
  const clients = getAccountantClientsInFolder(folder);
  const clientsId = `global-navigation-v2-folder-${folder.id}-clients`;

  return (
    <li
      className={`global-navigation-v2__folder${
        isOpen ? " global-navigation-v2__folder--open" : ""
      }`}
    >
      <div className="global-navigation-v2__folder-header">
        <button
          type="button"
          className={`product-shell-sidebar__item global-navigation-v2__folder-toggle${
            isSelected ? " global-navigation-v2__folder-toggle--active" : ""
          }`}
          aria-expanded={isOpen}
          aria-current={isSelected ? "true" : undefined}
          aria-controls={isOpen ? clientsId : undefined}
          disabled={disabled}
          onClick={() => onToggle(folder.id)}
        >
          <span className="product-shell-sidebar__item-icon" aria-hidden>
            <ShellIcon icon={IconFolder} size={17} />
          </span>
          <span className="product-shell-sidebar__item-label">{folder.name}</span>
        </button>
        <FolderOverflowMenu
          folderName={folder.name}
          disabled={disabled}
          onRename={() => onRename(folder)}
          onDelete={() => onDelete(folder.id)}
        />
      </div>
      {isOpen ? (
        clients.length > 0 ? (
          <ul id={clientsId} className="global-navigation-v2__folder-clients">
            {clients.map((client) => (
              <ClientRow
                key={client.id}
                client={client}
                isActive={false}
                isStarred={starredClientIds.has(client.id)}
                disabled={disabled}
                onSelect={onSelectClient}
                onToggleStar={onToggleStar}
              />
            ))}
          </ul>
        ) : (
          <p id={clientsId} className="global-navigation-v2__folder-empty">
            {ACCOUNTANT_CLIENT_FOLDER_EMPTY_COPY}
          </p>
        )
      ) : null}
    </li>
  );
}

type FolderDraft = {
  id: string;
  name: string;
  mode: "create" | "rename";
};

function FolderNameInput({
  draft,
  disabled,
  inputRef,
  onChange,
  onCommit,
  onCancel,
}: {
  draft: FolderDraft;
  disabled?: boolean;
  inputRef: Ref<HTMLInputElement>;
  onChange: (name: string) => void;
  onCommit: () => void;
  onCancel: () => void;
}) {
  return (
    <li className="global-navigation-v2__folder global-navigation-v2__folder--editing">
      {/* Prototype inline name field — Carbon Textbox is too large for the 152px nav panel. */}
      <div className="global-navigation-v2__folder-editor">
        <span className="product-shell-sidebar__item-icon" aria-hidden>
          <ShellIcon icon={IconFolder} size={17} />
        </span>
        <input
          ref={inputRef}
          className="global-navigation-v2__folder-name-input"
          type="text"
          value={draft.name}
          aria-label={ACCOUNTANT_CLIENT_FOLDER_NAME_LABEL}
          placeholder={ACCOUNTANT_CLIENT_FOLDER_NAME_LABEL}
          autoFocus
          disabled={disabled}
          onFocus={(event) => {
            if (draft.mode === "rename") {
              event.currentTarget.select();
            }
          }}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onCommit();
            }
            if (event.key === "Escape") {
              event.preventDefault();
              onCancel();
            }
          }}
          onBlur={onCommit}
        />
      </div>
    </li>
  );
}

/** Clients panel for Global Navigation V2 — Accountant preview only. */
export default function GlobalNavigationV2ClientsPanel({
  disabled = false,
}: GlobalNavigationV2ClientsPanelProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { dismissChatIfOpen } = useAskSageCopilot();
  const { audience, selectedClientId, setSelectedClientId, clearSelectedClient, setSelectedAppId } =
    useNavigationPreferences();
  const selectedFolderId = searchParams.get("folder") ?? undefined;
  const [starredClientIds, setStarredClientIds] = useState<ReadonlySet<string>>(() => new Set());
  const [folders, setFolders] = useState<AccountantClientFolder[]>(() => [...ACCOUNTANT_CLIENT_FOLDERS]);
  const [openFolderIds, setOpenFolderIds] = useState<ReadonlySet<string>>(() => new Set());
  const [folderDraft, setFolderDraft] = useState<FolderDraft | null>(null);
  const folderDraftRef = useRef<FolderDraft | null>(null);
  const folderNameInputRef = useRef<HTMLInputElement>(null);
  const nextFolderNumber = useRef(1);
  const selectedClient = selectedClientId ? findAccountantClient(selectedClientId) : undefined;
  const isAllClientsActive =
    pathname === PRODUCT_SHELL_ROUTES.clients && selectedFolderId === undefined;

  const starredClients = useMemo(
    () => ACCOUNTANT_CLIENTS.filter((client) => starredClientIds.has(client.id)),
    [starredClientIds],
  );

  const toggleFolder = (folderId: string) => {
    dismissChatIfOpen();
    setOpenFolderIds((previous) => {
      const next = new Set(previous);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
    navigate(`${PRODUCT_SHELL_ROUTES.clients}?folder=${folderId}`);
  };

  const addFolder = () => {
    if (folderDraft) {
      folderNameInputRef.current?.focus();
      return;
    }

    const nextDraft: FolderDraft = { id: `user-folder-${nextFolderNumber.current}`, name: "", mode: "create" };
    nextFolderNumber.current += 1;
    folderDraftRef.current = nextDraft;
    setFolderDraft(nextDraft);
  };

  const startRenameFolder = (folder: AccountantClientFolder) => {
    const nextDraft: FolderDraft = { id: folder.id, name: folder.name, mode: "rename" };
    folderDraftRef.current = nextDraft;
    setFolderDraft(nextDraft);
  };

  const deleteFolder = (folderId: string) => {
    if (folderDraftRef.current?.id === folderId) {
      folderDraftRef.current = null;
      setFolderDraft(null);
    }

    setFolders((previous) => removeAccountantClientFolder(previous, folderId));
    setOpenFolderIds((previous) => {
      if (!previous.has(folderId)) {
        return previous;
      }

      const next = new Set(previous);
      next.delete(folderId);
      return next;
    });
  };

  const updateFolderDraftName = (name: string) => {
    setFolderDraft((previous) => {
      if (!previous) {
        return previous;
      }

      const nextDraft = { ...previous, name };
      folderDraftRef.current = nextDraft;
      return nextDraft;
    });
  };

  const commitFolderDraft = () => {
    const draft = folderDraftRef.current;
    if (!draft) {
      return;
    }

    folderDraftRef.current = null;
    setFolderDraft(null);

    setFolders((previous) => {
      if (draft.mode === "rename") {
        return renameAccountantClientFolder(previous, draft.id, draft.name) ?? previous;
      }

      const folder = createNamedAccountantClientFolder(draft.id, draft.name);
      return folder ? [...previous, folder] : previous;
    });
  };

  const cancelFolderDraft = () => {
    folderDraftRef.current = null;
    setFolderDraft(null);
  };

  const toggleStar = (clientId: string) => {
    setStarredClientIds((previous) => {
      const next = new Set(previous);
      if (next.has(clientId)) {
        next.delete(clientId);
      } else {
        next.add(clientId);
      }
      return next;
    });
  };

  const selectClient = (clientId: string) => {
    dismissChatIfOpen();
    const landingPath = getAccountantClientLandingPath(clientId);
    setSelectedClientId(clientId);
    setSelectedAppId(getAppIdForPath(landingPath, audience) ?? "home");
    navigate(landingPath);
  };

  const handleBackToClients = () => {
    dismissChatIfOpen();
    clearSelectedClient();
    navigate(PRODUCT_SHELL_ROUTES.clients);
  };

  if (selectedClient) {
    return (
      <GlobalNavigationV2ClientActionsPanel
        client={selectedClient}
        disabled={disabled}
        onBack={handleBackToClients}
      />
    );
  }

  return (
    <div className="global-navigation-v2__nav global-navigation-v2__clients">
      <ul className="global-navigation-v2__clients-list" aria-label="Client views">
        <li>
          <NavLink
            to={PRODUCT_SHELL_ROUTES.clients}
            aria-label={ACCOUNTANT_CLIENTS_BACK_LABEL}
            className={`product-shell-sidebar__item global-navigation-v2__item${
              isAllClientsActive ? " product-shell-sidebar__item--active" : ""
            }`}
            onClick={() => dismissChatIfOpen()}
          >
            <span className="product-shell-sidebar__item-icon" aria-hidden>
              <ShellIcon icon={IconUsers} size={17} />
            </span>
            <span className="product-shell-sidebar__item-label">{ACCOUNTANT_CLIENTS_BACK_LABEL}</span>
          </NavLink>
        </li>
      </ul>

      <section
        className="global-navigation-v2__clients-section"
        aria-labelledby="global-navigation-v2-starred-clients-heading"
      >
        <p id="global-navigation-v2-starred-clients-heading" className="global-navigation-v2__parent-label">
          Starred clients
        </p>
        {starredClients.length === 0 ? (
          <p className="global-navigation-v2__clients-empty">{ACCOUNTANT_CLIENTS_EMPTY_STARRED_COPY}</p>
        ) : (
          <ul className="global-navigation-v2__clients-list">
            {starredClients.map((client) => (
              <ClientRow
                key={client.id}
                client={client}
                isActive={false}
                isStarred
                disabled={disabled}
                onSelect={selectClient}
                onToggleStar={toggleStar}
              />
            ))}
          </ul>
        )}
      </section>

      <section
        className="global-navigation-v2__clients-section"
        aria-labelledby="global-navigation-v2-folders-heading"
      >
        <div className="global-navigation-v2__clients-heading-row">
          <p id="global-navigation-v2-folders-heading" className="global-navigation-v2__parent-label">
            {ACCOUNTANT_CLIENT_FOLDERS_HEADING}
          </p>
          <div className="global-navigation-v2__clients-heading-actions">
            <button
              type="button"
              className="global-navigation-v2__clients-heading-action"
              aria-label={ACCOUNTANT_CLIENTS_ADD_LABEL}
              disabled={disabled}
              onClick={addFolder}
            >
              <ShellIcon icon={IconPlus} size={16} />
            </button>
            <button
              type="button"
              className="global-navigation-v2__clients-heading-action"
              aria-label="Search folders"
              disabled={disabled}
            >
              <ShellIcon icon={IconSearch} size={16} />
            </button>
          </div>
        </div>
        <ul className="global-navigation-v2__clients-list">
          {folders.map((folder) =>
            folderDraft?.mode === "rename" && folderDraft.id === folder.id ? (
              <FolderNameInput
                key={folder.id}
                draft={folderDraft}
                disabled={disabled}
                inputRef={folderNameInputRef}
                onChange={updateFolderDraftName}
                onCommit={commitFolderDraft}
                onCancel={cancelFolderDraft}
              />
            ) : (
              <FolderRow
                key={folder.id}
                folder={folder}
                isOpen={openFolderIds.has(folder.id)}
                isSelected={selectedFolderId === folder.id}
                disabled={disabled}
                starredClientIds={starredClientIds}
                onToggle={toggleFolder}
                onRename={startRenameFolder}
                onDelete={deleteFolder}
                onSelectClient={selectClient}
                onToggleStar={toggleStar}
              />
            ),
          )}
          {folderDraft?.mode === "create" ? (
            <FolderNameInput
              draft={folderDraft}
              disabled={disabled}
              inputRef={folderNameInputRef}
              onChange={updateFolderDraftName}
              onCommit={commitFolderDraft}
              onCancel={cancelFolderDraft}
            />
          ) : null}
        </ul>
      </section>
    </div>
  );
}
