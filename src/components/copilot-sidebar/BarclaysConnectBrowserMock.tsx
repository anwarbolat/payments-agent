import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconCheck, IconLock } from "@tabler/icons-react";
import ButtonNext, { type ButtonHandle } from "carbon-react/lib/components/button/__next__";
import { LoaderSpinner } from "carbon-react/lib/components/loader-spinner";
import Typography from "carbon-react/lib/components/typography";
import BankInstitutionLogo from "../bank-account/BankInstitutionLogo";
import ShellIcon from "../product-shell/ShellIcon";
import { ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT } from "../../data/companiesHouseData";
import "../../pages/spend/bank-accounts.css";
import "./barclays-connect-browser-mock.css";

type BarclaysConnectBrowserMockProps = {
  open: boolean;
  onConnect: () => void;
  onCancel: () => void;
};

type ConnectPhase = "ready" | "connecting" | "success";

const CONNECTING_MS = 900;
const SUCCESS_HOLD_MS = 1400;

/**
 * PROTOTYPE: faux Open Banking browser window for the welcome onboarding flow.
 * Replace with the real Barclays / Open Banking handoff.
 */
export default function BarclaysConnectBrowserMock({
  open,
  onConnect,
  onCancel,
}: BarclaysConnectBrowserMockProps) {
  const titleId = useId();
  const connectRef = useRef<ButtonHandle>(null);
  const timersRef = useRef<number[]>([]);
  const [phase, setPhase] = useState<ConnectPhase>("ready");
  const account = ROSE_AND_RYE_SUGGESTED_BANK_ACCOUNT;
  const isBusy = phase !== "ready";

  const clearTimers = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  };

  useEffect(() => {
    if (!open) {
      clearTimers();
      setPhase("ready");
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      if (phase === "ready") connectRef.current?.focusButton();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (phase === "ready") onCancel();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onCancel, phase]);

  useEffect(() => () => clearTimers(), []);

  const handleConnect = () => {
    if (isBusy) return;
    setPhase("connecting");
    const successTimer = window.setTimeout(() => {
      setPhase("success");
      const completeTimer = window.setTimeout(() => {
        onConnect();
      }, SUCCESS_HOLD_MS);
      timersRef.current.push(completeTimer);
    }, CONNECTING_MS);
    timersRef.current.push(successTimer);
  };

  if (!open) return null;

  return createPortal(
    <div className="barclays-connect-mock" role="presentation">
      <button
        type="button"
        className="barclays-connect-mock__backdrop"
        aria-label="Close Barclays connection window"
        onClick={() => {
          if (!isBusy) onCancel();
        }}
        disabled={isBusy}
      />
      <div
        className="barclays-connect-mock__window"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="barclays-connect-mock__chrome">
          <div className="barclays-connect-mock__traffic" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <p id={titleId} className="barclays-connect-mock__chrome-title">
            Barclays – Secure connection
          </p>
          <button
            type="button"
            className="barclays-connect-mock__chrome-close"
            aria-label="Close window"
            onClick={() => {
              if (!isBusy) onCancel();
            }}
            disabled={isBusy}
          >
            ×
          </button>
        </div>

        <div className="barclays-connect-mock__url" aria-hidden>
          <span className="barclays-connect-mock__url-lock">
            <ShellIcon icon={IconLock} size={14} />
          </span>
          <span className="barclays-connect-mock__url-text">
            https://www.barclays.co.uk/open-banking/authorise
          </span>
        </div>

        <div className="barclays-connect-mock__body">
          {phase === "ready" ? (
            <>
              <div className="barclays-connect-mock__brand">
                <BankInstitutionLogo institutionDomains={[account.logoDomain]} />
                <Typography variant="h2" as="h2" mb={0}>
                  Connect your account
                </Typography>
              </div>

              <Typography variant="p" as="p" m={0}>
                Sage is requesting permission to securely connect{" "}
                <strong>{account.accountName}</strong> for Rose &amp; Rye Bakery Ltd.
              </Typography>

              <dl className="barclays-connect-mock__facts">
                <div>
                  <dt>Account</dt>
                  <dd>{account.accountNumber}</dd>
                </div>
                <div>
                  <dt>Sort code</dt>
                  <dd>{account.sortCode}</dd>
                </div>
                <div>
                  <dt>Access</dt>
                  <dd>Balances and transactions</dd>
                </div>
              </dl>

              <div className="barclays-connect-mock__actions">
                <ButtonNext
                  ref={connectRef}
                  type="button"
                  variantType="primary"
                  size="medium"
                  onClick={handleConnect}
                >
                  Connect
                </ButtonNext>
                <ButtonNext type="button" variantType="tertiary" size="medium" onClick={onCancel}>
                  Cancel
                </ButtonNext>
              </div>
            </>
          ) : null}

          {phase === "connecting" ? (
            <div className="barclays-connect-mock__status" role="status" aria-live="polite">
              <LoaderSpinner size="medium" showSpinnerLabel={false} />
              <div>
                <Typography variant="h3" as="h3" mb={0}>
                  Connecting to Barclays
                </Typography>
                <Typography variant="p" as="p" m={0} mt={1}>
                  Approving secure access to {account.accountName}…
                </Typography>
              </div>
            </div>
          ) : null}

          {phase === "success" ? (
            <div
              className="barclays-connect-mock__status barclays-connect-mock__status--success"
              role="status"
              aria-live="polite"
            >
              <span className="barclays-connect-mock__success-icon" aria-hidden>
                <ShellIcon icon={IconCheck} size={22} />
              </span>
              <div>
                <Typography variant="h3" as="h3" mb={0}>
                  Connected successfully
                </Typography>
                <Typography variant="p" as="p" m={0} mt={1}>
                  {account.accountName} is now linked. Returning to Sage…
                </Typography>
              </div>
            </div>
          ) : null}

          <Typography variant="small" as="p" m={0} className="barclays-connect-mock__legal">
            PROTOTYPE: this window mocks an Open Banking approval. No real Barclays
            connection is made.
          </Typography>
        </div>
      </div>
    </div>,
    document.body,
  );
}
