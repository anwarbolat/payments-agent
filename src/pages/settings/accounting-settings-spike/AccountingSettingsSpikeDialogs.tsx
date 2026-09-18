import ButtonNext from "carbon-react/lib/components/button/__next__";
import Dialog from "carbon-react/lib/components/dialog";
import Typography from "carbon-react/lib/components/typography";
import type {
  ACCOUNTING_SETTINGS_BUSINESS,
  ACCOUNTING_SETTINGS_CIS,
  ACCOUNTING_SETTINGS_STRIPE,
  ACCOUNTING_SETTINGS_UPGRADE_DIALOG,
} from "../../../data/accountingSettingsSpikeData";

export type AccountingSettingsInfoDialog =
  | "upgrade"
  | "stripe"
  | "cis"
  | "switch-type"
  | null;

type AccountingSettingsSpikeDialogsProps = {
  active: AccountingSettingsInfoDialog;
  onClose: () => void;
  copy: {
    upgrade: typeof ACCOUNTING_SETTINGS_UPGRADE_DIALOG;
    business: typeof ACCOUNTING_SETTINGS_BUSINESS;
    stripe: typeof ACCOUNTING_SETTINGS_STRIPE;
    cis: typeof ACCOUNTING_SETTINGS_CIS;
  };
};

/** Prototype dialogs for upgrade, business-type switch, and Learn more. */
export default function AccountingSettingsSpikeDialogs({
  active,
  onClose,
  copy,
}: AccountingSettingsSpikeDialogsProps) {
  return (
    <>
      <Dialog
        open={active === "upgrade"}
        onCancel={onClose}
        title={copy.upgrade.title}
        size="medium-small"
      >
        <Typography variant="p" as="p" mb={3}>
          {copy.upgrade.body}
        </Typography>
        <ButtonNext variant="default" variantType="primary" size="small" onClick={onClose}>
          {copy.upgrade.confirmLabel}
        </ButtonNext>
      </Dialog>

      <Dialog
        open={active === "switch-type"}
        onCancel={onClose}
        title={copy.business.switchDialogTitle}
        size="medium-small"
      >
        <Typography variant="p" as="p" mb={3}>
          {copy.business.switchDialogBody}
        </Typography>
        <ButtonNext variant="default" variantType="primary" size="small" onClick={onClose}>
          {copy.business.switchConfirmLabel}
        </ButtonNext>
      </Dialog>

      <Dialog
        open={active === "stripe"}
        onCancel={onClose}
        title={copy.stripe.learnMoreTitle}
        size="medium-small"
      >
        <Typography variant="p" as="p" mb={3}>
          {copy.stripe.learnMoreBody}
        </Typography>
        <ButtonNext variant="default" variantType="primary" size="small" onClick={onClose}>
          Close
        </ButtonNext>
      </Dialog>

      <Dialog
        open={active === "cis"}
        onCancel={onClose}
        title={copy.cis.learnMoreTitle}
        size="medium-small"
      >
        <Typography variant="p" as="p" mb={3}>
          {copy.cis.learnMoreBody}
        </Typography>
        <ButtonNext variant="default" variantType="primary" size="small" onClick={onClose}>
          Close
        </ButtonNext>
      </Dialog>
    </>
  );
}
