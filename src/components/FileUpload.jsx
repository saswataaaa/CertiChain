import { useRef, useState } from "react";
import { FileText, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { validatePdfFile } from "../utils/validation";
import { formatBytes } from "../utils/format";
import LoadingSpinner from "./LoadingSpinner";
export default function FileUpload({ id, label, file, onSelect, onRemove, error, busy = false }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [checking, setChecking] = useState(false);
  const [localError, setLocalError] = useState("");

  const shownError = localError || error;

  function openPicker() {
    inputRef.current?.click();
  }

  async function handleFile(candidate) {
    if (!candidate) return;
    setChecking(true);
    const problem = await validatePdfFile(candidate);
    setChecking(false);
    if (problem) {
      setLocalError(problem);
      return;
    }
    setLocalError("");
    onSelect(candidate);
  }

  function handleInputChange(event) {
    handleFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files.length > 1) {
      setLocalError("Please drop one PDF file at a time.");
      return;
    }
    handleFile(event.dataTransfer.files?.[0]);
  }

  function handleRemove() {
    setLocalError("");
    onRemove();
  }

  return (
    <div className="field">
      <span className="label" id={`${id}-label`}>
        {label}
      </span>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        tabIndex={-1}
        onChange={handleInputChange}
      />

      {file ? (
        <div className="file-chosen">
          <span className="file-chosen-icon">
            <FileText size={22} aria-hidden="true" />
          </span>
          <div className="file-chosen-info">
            <strong title={file.name}>{file.name}</strong>
            <span>{formatBytes(file.size)}</span>
          </div>
          {busy && <LoadingSpinner size={16} />}
          <div className="file-chosen-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={openPicker}>
              <RefreshCw size={15} aria-hidden="true" /> Replace
            </button>
            <button type="button" className="btn btn-ghost btn-sm btn-danger-text" onClick={handleRemove}>
              <Trash2 size={15} aria-hidden="true" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`dropzone${dragging ? " is-dragging" : ""}${shownError ? " has-error" : ""}`}
          role="button"
          tabIndex={0}
          aria-labelledby={`${id}-label`}
          aria-invalid={shownError ? "true" : "false"}
          onClick={openPicker}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openPicker();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {checking ? (
            <LoadingSpinner label="Checking file..." />
          ) : (
            <>
              <UploadCloud size={28} aria-hidden="true" />
              <p>
                <strong>Drag a PDF here</strong> or <span className="link-text">browse your files</span>
              </p>
              <small>PDF only, up to 10 MB</small>
            </>
          )}
        </div>
      )}

      {shownError && (
        <p className="field-error" role="alert">
          {shownError}
        </p>
      )}
    </div>
  );
}
