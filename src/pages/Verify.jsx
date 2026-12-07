import { useEffect, useRef, useState } from "react";
import { CheckCircle2, FileWarning, SearchX } from "lucide-react";
import FileUpload from "../components/FileUpload";
import StatusCard from "../components/StatusCard";
import CopyButton from "../components/CopyButton";
import LoadingSpinner from "../components/LoadingSpinner";
import { calculateFileHash, compareHashes } from "../utils/hash";
import { getCertificate, describeBlockchainError } from "../utils/blockchain";
import { validateCertificateId, validatePdfFile } from "../utils/validation";
import { formatDate, formatDateTime } from "../utils/format";

function DetailRow({ label, children }) {
  if (!children) return null;
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function Verify() {
  const submitting = useRef(false); 
  const resultRef = useRef(null);
  const formRef = useRef(null);

  const [certificateId, setCertificateId] = useState("");
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState(null); 
  const [result, setResult] = useState(null); 
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [result]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting.current) return;

    const found = {};
    const idError = validateCertificateId(certificateId);
    if (idError) found.certificateId = idError;
    const fileError = file ? await validatePdfFile(file) : "Upload the certificate PDF.";
    if (fileError) found.file = fileError;
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }

    submitting.current = true;
    setWorking(true);
    setProblem(null);
    setResult(null);

    try {
      const id = certificateId.trim();
      const uploadedHash = await calculateFileHash(file);
      const record = await getCertificate(id); 
      const verifiedAt = new Date();

      if (!record) {
        setResult({ status: "notfound", certificateId: id, verifiedAt });
      } else if (compareHashes(uploadedHash, record.fileHash)) {
        setResult({ status: "verified", record, uploadedHash, verifiedAt });
      } else {
        setResult({
          status: "tampered",
          certificateId: id,
          uploadedHash,
          originalHash: record.fileHash,
          verifiedAt,
        });
      }
    } catch (err) {
      setProblem(describeBlockchainError(err));
    } finally {
      submitting.current = false;
      setWorking(false);
    }
  }

  function reset() {
    setCertificateId("");
    setFile(null);
    setErrors({});
    setProblem(null);
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Verify Academic Certificate</h1>
        <p>Check whether an academic certificate is authentic and unchanged.</p>
      </header>

      <div className="split">
        <div className="main-col">
          {!result && (
            <form className="panel form" onSubmit={handleSubmit} noValidate ref={formRef}>
              <fieldset disabled={working}>
                <div className="field">
                  <label className="label" htmlFor="verifyId">
                    Certificate ID
                  </label>
                  <input
                    id="verifyId"
                    className="input mono"
                    value={certificateId}
                    onChange={(e) => {
                      setCertificateId(e.target.value);
                      if (errors.certificateId) setErrors((er) => ({ ...er, certificateId: "" }));
                    }}
                    autoComplete="off"
                    maxLength={64}
                    aria-invalid={Boolean(errors.certificateId)}
                    aria-describedby={errors.certificateId ? "verifyId-error" : undefined}
                  />
                  {errors.certificateId && (
                    <p className="field-error" id="verifyId-error" role="alert">
                      {errors.certificateId}
                    </p>
                  )}
                </div>

                <FileUpload
                  id="verifyFile"
                  label="Upload certificate PDF"
                  file={file}
                  error={errors.file}
                  onSelect={(f) => {
                    setFile(f);
                    setErrors((e) => ({ ...e, file: "" }));
                  }}
                  onRemove={() => setFile(null)}
                />
              </fieldset>

              {problem && (
                <StatusCard tone={problem.code === "NOT_CONFIGURED" ? "warning" : "danger"} title={problem.title}>
                  <p>{problem.message}</p>
                </StatusCard>
              )}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-lg" disabled={working}>
                  {working ? <LoadingSpinner label="Verifying..." /> : "Verify Certificate"}
                </button>
              </div>
            </form>
          )}

          {result && (
            <div className="panel result-panel" ref={resultRef}>
              {result.status === "verified" && (
                <>
                  <StatusCard tone="success" size="large" title="Certificate Verified">
                    <p>
                      The uploaded certificate matches the original certificate record registered on the blockchain.
                    </p>
                  </StatusCard>
                  <dl className="detail-list">
                    <DetailRow label="Certificate ID">
                      <span className="mono">{result.record.certificateId}</span>
                    </DetailRow>
                    <DetailRow label="Student name">{result.record.studentName}</DetailRow>
                    <DetailRow label="Course / degree">{result.record.courseName}</DetailRow>
                    <DetailRow label="Institution">{result.record.institutionName}</DetailRow>
                    <DetailRow label="Issue date">{formatDate(result.record.issueDate)}</DetailRow>
                    {result.record.transactionHash && (
                      <DetailRow label="Blockchain transaction hash">
                        <span className="mono hash-text">{result.record.transactionHash}</span>
                        <CopyButton text={result.record.transactionHash} label="Copy hash" />
                      </DetailRow>
                    )}
                    <DetailRow label="Verified on">{formatDateTime(result.verifiedAt)}</DetailRow>
                  </dl>
                </>
              )}

              {result.status === "tampered" && (
                <>
                  <StatusCard tone="danger" size="large" title="Certificate Verification Failed">
                    <p>The uploaded certificate does not match the original certificate registered on the blockchain.</p>
                  </StatusCard>
                  <dl className="detail-list">
                    <DetailRow label="Certificate ID">
                      <span className="mono">{result.certificateId}</span>
                    </DetailRow>
                    <DetailRow label="Uploaded file hash">
                      <span className="mono hash-text">{result.uploadedHash}</span>
                    </DetailRow>
                    <DetailRow label="Original blockchain hash">
                      <span className="mono hash-text">{result.originalHash}</span>
                    </DetailRow>
                    <DetailRow label="Checked on">{formatDateTime(result.verifiedAt)}</DetailRow>
                  </dl>
                </>
              )}

              {result.status === "notfound" && (
                <>
                  <StatusCard tone="warning" size="large" title="Certificate Not Found">
                    <p>No certificate record exists for this certificate ID.</p>
                  </StatusCard>
                  <dl className="detail-list">
                    <DetailRow label="Certificate ID searched">
                      <span className="mono">{result.certificateId}</span>
                    </DetailRow>
                    <DetailRow label="Checked on">{formatDateTime(result.verifiedAt)}</DetailRow>
                  </dl>
                </>
              )}

              <div className="form-actions">
                <button type="button" className="btn btn-primary" onClick={reset}>
                  Verify another certificate
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="aside">
          <section className="panel panel-quiet">
            <h2>What the results mean</h2>
            <ul className="legend">
              <li>
                <CheckCircle2 size={20} className="c-green" aria-hidden="true" />
                <div>
                  <strong>Verified</strong>
                  <span>The file is identical to the one the institution registered.</span>
                </div>
              </li>
              <li>
                <FileWarning size={20} className="c-red" aria-hidden="true" />
                <div>
                  <strong>Verification failed</strong>
                  <span>The ID exists, but this file has been changed or is a different file.</span>
                </div>
              </li>
              <li>
                <SearchX size={20} className="c-amber" aria-hidden="true" />
                <div>
                  <strong>Not found</strong>
                  <span>No record exists for that ID. Check it for typing mistakes.</span>
                </div>
              </li>
            </ul>
          </section>
          <section className="panel panel-quiet">
            <h2>Your file stays with you</h2>
            <p className="aside-text">
              The PDF is read in your browser to calculate its hash. Only the hash is compared with the blockchain
              record, and the file is not uploaded anywhere.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
