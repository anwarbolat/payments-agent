import { useEffect, useRef, useState } from "react";
import type { FileUploadStatusProps } from "carbon-react/lib/components/file-input/__internal__/file-upload-status/file-upload-status.component";
import {
  INVOICE_ATTACHMENT_MAX_BYTES,
  getStoredInvoiceAttachment,
  isAcceptedInvoiceAttachment,
  readFileAsDataUrl,
  removeStoredInvoiceAttachment,
  saveStoredInvoiceAttachment,
  type StoredInvoiceAttachment,
} from "../utils/invoiceAttachmentStorage";

export type InvoiceUploadStatus = FileUploadStatusProps;

/**
 * PROTOTYPE: local file pick + simulated upload progress, persisted in
 * localStorage (same behaviour as the Copilot invoice canvas).
 */
export function useInvoiceAttachmentUpload(invoiceNumber: string) {
  const [uploadStatus, setUploadStatus] = useState<InvoiceUploadStatus | undefined>(undefined);
  const uploadProgressTimerRef = useRef<number | null>(null);

  const clearUploadProgressTimer = () => {
    if (uploadProgressTimerRef.current !== null) {
      window.clearInterval(uploadProgressTimerRef.current);
      uploadProgressTimerRef.current = null;
    }
  };

  const buildCompletedUploadStatus = (
    attachment: StoredInvoiceAttachment,
    status: "completed" | "previously"
  ): InvoiceUploadStatus => ({
    status,
    filename: attachment.filename,
    href: attachment.dataUrl,
    iconType: attachment.mimeType === "application/pdf" ? "file_pdf" : "file_image",
    onAction: () => {
      removeStoredInvoiceAttachment(invoiceNumber);
      setUploadStatus(undefined);
    },
  });

  useEffect(() => {
    clearUploadProgressTimer();

    const storedAttachment = getStoredInvoiceAttachment(invoiceNumber);
    if (storedAttachment) {
      setUploadStatus(buildCompletedUploadStatus(storedAttachment, "previously"));
      return;
    }

    setUploadStatus(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload only when invoice changes
  }, [invoiceNumber]);

  useEffect(() => () => clearUploadProgressTimer(), []);

  const handleAttachmentChange = (files: FileList) => {
    const file = files[0];
    if (!file) {
      return;
    }

    clearUploadProgressTimer();

    if (!isAcceptedInvoiceAttachment(file)) {
      setUploadStatus({
        status: "error",
        filename: file.name,
        message: "Use a PDF, PNG or JPG file.",
        onAction: () => setUploadStatus(undefined),
      });
      return;
    }

    if (file.size > INVOICE_ATTACHMENT_MAX_BYTES) {
      setUploadStatus({
        status: "error",
        filename: file.name,
        message: "File is too large for this demo (max 2MB).",
        onAction: () => setUploadStatus(undefined),
      });
      return;
    }

    setUploadStatus({
      status: "uploading",
      filename: file.name,
      progress: 0,
      onAction: () => {
        clearUploadProgressTimer();
        setUploadStatus(undefined);
      },
    });

    let progress = 0;
    uploadProgressTimerRef.current = window.setInterval(() => {
      progress = Math.min(progress + 20, 90);
      setUploadStatus({
        status: "uploading",
        filename: file.name,
        progress,
        onAction: () => {
          clearUploadProgressTimer();
          setUploadStatus(undefined);
        },
      });
    }, 120);

    void readFileAsDataUrl(file)
      .then((dataUrl) => {
        clearUploadProgressTimer();

        const attachment: StoredInvoiceAttachment = {
          id: `${invoiceNumber}-${Date.now()}`,
          filename: file.name,
          mimeType: file.type || "application/octet-stream",
          dataUrl,
          uploadedAt: new Date().toISOString(),
        };

        try {
          saveStoredInvoiceAttachment(invoiceNumber, attachment);
        } catch {
          setUploadStatus({
            status: "error",
            filename: file.name,
            message: "Could not save file in browser storage. Try a smaller file.",
            onAction: () => setUploadStatus(undefined),
          });
          return;
        }

        setUploadStatus(buildCompletedUploadStatus(attachment, "completed"));
      })
      .catch(() => {
        clearUploadProgressTimer();
        setUploadStatus({
          status: "error",
          filename: file.name,
          message: "Could not read that file. Try another PDF, PNG or JPG.",
          onAction: () => setUploadStatus(undefined),
        });
      });
  };

  return { uploadStatus, handleAttachmentChange };
}
