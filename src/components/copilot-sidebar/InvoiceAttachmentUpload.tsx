import { useEffect, useRef, useState } from "react";
import { IconUpload } from "@tabler/icons-react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { FileUploadStatus } from "carbon-react/lib/components/file-input/__internal__/file-upload-status/file-upload-status.component";
import type { FileUploadStatusProps } from "carbon-react/lib/components/file-input/__internal__/file-upload-status/file-upload-status.component";
import ShellIcon from "../product-shell/ShellIcon";
import { CANVAS_ACTION_ICON_SIZE } from "./CanvasPanelHeader";

type InvoiceUploadStatus = FileUploadStatusProps;

type InvoiceAttachmentUploadProps = {
  id: string;
  label: string;
  inputHint: string;
  buttonText: string;
  dragAndDropText: string;
  accept: string;
  uploadStatus?: InvoiceUploadStatus;
  onChange: (files: FileList) => void;
};

/**
 * Invoice attachment picker — subtle ButtonNext with upload icon, matching canvas header actions.
 */
export function InvoiceAttachmentUpload({
  id,
  label,
  inputHint,
  buttonText,
  dragAndDropText,
  accept,
  uploadStatus,
  onChange,
}: InvoiceAttachmentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDraggedOver, setIsDraggedOver] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  useEffect(() => {
    const onDocumentDragOver = (event: DragEvent) => {
      event.preventDefault();
      if (event.dataTransfer?.types.includes("Files")) {
        setIsDraggingFile(true);
      }
    };

    const onDocumentDragLeave = (event: DragEvent) => {
      event.preventDefault();
      setIsDraggingFile(false);
    };

    const onDocumentDrop = (event: DragEvent) => {
      event.preventDefault();
      setIsDraggingFile(false);
    };

    document.addEventListener("dragover", onDocumentDragOver);
    document.addEventListener("dragleave", onDocumentDragLeave);
    document.addEventListener("drop", onDocumentDrop);

    return () => {
      document.removeEventListener("dragover", onDocumentDragOver);
      document.removeEventListener("dragleave", onDocumentDragLeave);
      document.removeEventListener("drop", onDocumentDrop);
    };
  }, []);

  const handleFiles = (files: FileList | null) => {
    if (files?.length) {
      onChange(files);
    }
  };

  const dropzoneClassName = [
    "sage-copilot-invoice-attachment__dropzone",
    isDraggedOver ? "sage-copilot-invoice-attachment__dropzone--dragged-over" : "",
    isDraggingFile ? "sage-copilot-invoice-attachment__dropzone--dragging-file" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="sage-copilot-invoice-attachment" data-component="file-input">
      <label className="sage-copilot-invoice-document__label sage-copilot-invoice-attachment__label" htmlFor={id}>
        {label}
      </label>
      <Typography variant="small" as="p" margin={0} className="sage-copilot-invoice-attachment__hint">
        {inputHint}
      </Typography>

      {uploadStatus ? (
        <div className="sage-copilot-invoice-attachment__status" data-role="file-input-presentation">
          <FileUploadStatus {...uploadStatus} />
        </div>
      ) : (
        <>
          <input
            ref={inputRef}
            id={id}
            className="sage-copilot-invoice-attachment__input"
            type="file"
            accept={accept}
            onChange={(event) => handleFiles(event.target.files)}
          />
          <div
            className={dropzoneClassName}
            data-role="file-input-presentation"
            role="button"
            tabIndex={0}
            aria-label={`${buttonText}. ${dragAndDropText}`}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                inputRef.current?.click();
              }
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setIsDraggedOver(false);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              if (event.dataTransfer?.types.includes("Files")) {
                setIsDraggedOver(true);
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setIsDraggedOver(false);
              handleFiles(event.dataTransfer.files);
            }}
          >
            <ButtonNext
              variant="default"
              variantType="subtle"
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                inputRef.current?.click();
              }}
            >
              {buttonText}
              <ShellIcon icon={IconUpload} size={CANVAS_ACTION_ICON_SIZE} />
            </ButtonNext>
            <Typography variant="p" as="p" margin={0} className="sage-copilot-invoice-attachment__drop-hint">
              {dragAndDropText}
            </Typography>
          </div>
        </>
      )}
    </div>
  );
}
