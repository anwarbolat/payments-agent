import { useState, type FormEvent } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Dialog from "carbon-react/lib/components/dialog";
import Textbox from "carbon-react/lib/components/textbox";
import { IconCheck, IconQrcode } from "@tabler/icons-react";
import ShellIcon from "../product-shell/ShellIcon";
import "./companion-app-dialog.css";

type CompanionAppDialogProps = {
  onCancel: () => void;
  onLinkSent: (mobileNumber: string) => void;
};

/** Prototype download hand-off for the companion mobile app. */
export default function CompanionAppDialog({
  onCancel,
  onLinkSent,
}: CompanionAppDialogProps) {
  const [mobileNumber, setMobileNumber] = useState("");
  const [mobileNumberError, setMobileNumberError] = useState("");
  const [sentTo, setSentTo] = useState("");

  const sendDownloadLink = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const digitCount = mobileNumber.replace(/\D/g, "").length;

    if (digitCount < 10) {
      setMobileNumberError("Enter a valid mobile number, including the area code.");
      setSentTo("");
      return;
    }

    // PROTOTYPE: show the successful hand-off; replace with the mobile-link service.
    setMobileNumberError("");
    setSentTo(mobileNumber.trim());
    onLinkSent(mobileNumber.trim());
  };

  return (
    <Dialog
      open
      size="small"
      title="Get the Sage Accounting app"
      subtitle="Keep on top of your business when you are away from your desk."
      onCancel={onCancel}
      footer={(
        <ButtonNext variantType="primary" size="medium" onClick={onCancel}>
          Done
        </ButtonNext>
      )}
    >
      <div className="companion-app-dialog">
        <section className="companion-app-dialog__scan" aria-labelledby="companion-app-scan-title">
          <div className="companion-app-dialog__qr" aria-hidden="true">
            <IconQrcode stroke={1.5} />
          </div>
          <div className="companion-app-dialog__scan-copy">
            <h3 id="companion-app-scan-title">Scan to download</h3>
            <p>Open your phone camera and point it at the QR code.</p>
          </div>
        </section>

        <div className="companion-app-dialog__divider" aria-hidden="true">
          <span>Or</span>
        </div>

        <form className="companion-app-dialog__form" onSubmit={sendDownloadLink} noValidate>
          <div className="companion-app-dialog__form-copy">
            <h3>Send a download link</h3>
            <p>We will text a secure app download link to your mobile.</p>
          </div>
          <div className="companion-app-dialog__send-row">
            <div className="companion-app-dialog__mobile-field">
              <Textbox
                label="Mobile number"
                inputMode="tel"
                autoComplete="tel"
                placeholder="07123 456789"
                value={mobileNumber}
                error={mobileNumberError || undefined}
                onChange={(event) => {
                  setMobileNumber(event.target.value);
                  setMobileNumberError("");
                  setSentTo("");
                }}
                required
              />
            </div>
            <ButtonNext variantType="secondary" size="medium" type="submit">
              Send link
            </ButtonNext>
          </div>
          {sentTo ? (
            <p className="companion-app-dialog__success" role="status">
              <ShellIcon icon={IconCheck} size={16} />
              Download link sent to {sentTo}.
            </p>
          ) : null}
        </form>
      </div>
    </Dialog>
  );
}
