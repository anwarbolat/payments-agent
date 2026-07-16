import { useEffect, useRef, useState } from "react";
import ButtonNext from "carbon-react/lib/components/button/__next__";
import Typography from "carbon-react/lib/components/typography";
import { FileUploadStatus } from "carbon-react/lib/components/file-input/__internal__/file-upload-status/file-upload-status.component";
import type { FileUploadStatusProps } from "carbon-react/lib/components/file-input/__internal__/file-upload-status/file-upload-status.component";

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
 * Invoice attachment picker — mirrors Carbon FileInput layout but uses ButtonNext
 * secondary so the trigger matches other canvas actions (e.g. Download).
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
      <label className="sage-copilot-invoice-attachment__label" htmlFor={id}>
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
              variantType="secondary"
              size="small"
              onClick={() => inputRef.current?.click()}
            >
              {buttonText}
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
