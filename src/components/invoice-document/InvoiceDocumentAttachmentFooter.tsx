import { InvoiceAttachmentUpload } from "../copilot-sidebar/InvoiceAttachmentUpload";
import { useInvoiceAttachmentUpload } from "../../hooks/useInvoiceAttachmentUpload";

type InvoiceDocumentAttachmentFooterProps = {
  invoiceNumber: string;
};

/**
 * Attachment picker for the totals row — same control as the Copilot canvas.
 * Lives beside Subtotal / VAT / Total in InvoiceDocumentView’s linesFooter slot.
 */
export default function InvoiceDocumentAttachmentFooter({
  invoiceNumber,
}: InvoiceDocumentAttachmentFooterProps) {
  const { uploadStatus, handleAttachmentChange } = useInvoiceAttachmentUpload(invoiceNumber);

  return (
    <InvoiceAttachmentUpload
      id={`invoice-attachment-${invoiceNumber}`}
      label="Attach files"
      inputHint="PDF, PNG or JPG up to 2MB"
      buttonText="Select file"
      dragAndDropText="or drag and drop your file"
      accept=".pdf,.png,.jpg,.jpeg"
      uploadStatus={uploadStatus}
      onChange={handleAttachmentChange}
    />
  );
}
