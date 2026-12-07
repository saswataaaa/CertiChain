import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react";
import FileUpload from "../components/FileUpload";
import StatusCard from "../components/StatusCard";
import CopyButton from "../components/CopyButton";
import LoadingSpinner from "../components/LoadingSpinner";
import { useWallet } from "../context/WalletContext";
import { calculateFileHash } from "../utils/hash";
import { checkBlockchainReady, registerCertificate, describeBlockchainError } from "../utils/blockchain";
import {
  cleanText,
  validateStudentName,
  validateRegistrationNumber,
  validateCertificateId,
  validateName,
  validateIssueDate,
  validatePdfFile,
} from "../utils/validation";

const EMPTY_FORM = {
  studentName: "",
  registrationNumber: "",
  certificateId: "",
  courseName: "",
  institutionName: "",
  issueDate: "",
};

// The steps shown while a registration is running.
const STEPS = [
  { key: "ready", label: "Checking the blockchain connection" },
  { key: "hash", label: "Calculating the SHA-256 hash of the PDF" },
  { key: "checking", label: "Checking the certificate ID is not already used" },
  { key: "wallet", label: "Waiting for your approval in MetaMask" },
  { key: "confirming", label: "Waiting for the blockchain to confirm" },
];

function validateAll(form, file, agreed) {
  const errors = {
    studentName: validateStudentName(form.studentName),
    registrationNumber: validateRegistrationNumber(form.registrationNumber),
    certificateId: validateCertificateId(form.certificateId),
    courseName: validateName(form.courseName, "Course / degree name"),
    institutionName: validateName(form.institutionName, "Institution name"),
    issueDate: validateIssueDate(form.issueDate),
    file: file ? "" : "Upload the certificate PDF.",
    agreed: agreed ? "" : "Please confirm before registering.",
  };
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className="field">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && (
        <p className="field-error" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Register() {
  const wallet = useWallet();
  const formRef = useRef(null);
  const submitting = useRef(false); // blocks double submissions

  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [previewHash, setPreviewHash] = useState("");
  const [hashing, setHashing] = useState(false);

  const [phase, setPhase] = useState("idle"); // idle | working | done
  const [step, setStep] = useState("");
  const [problem, setProblem] = useState(null);
  const [result, setResult] = useState(null);

  // Show the file's SHA-256 as soon as a PDF is chosen.
  useEffect(() => {
    if (!file) {
      setPreviewHash("");
      return undefined;
    }
    let cancelled = false;
    setHashing(true);
    calculateFileHash(file)
      .then((h) => !cancelled && setPreviewHash(h))
      .catch(() => !cancelled && setPreviewHash(""))
      .finally(() => !cancelled && setHashing(false));
    return () => {
      cancelled = true;
    };
  }, [file]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
  }

  function focusFirstError() {
    setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting.current) return;

    const found = validateAll(form, file, agreed);
    const fileProblem = file ? await validatePdfFile(file) : "";
    if (fileProblem) found.file = fileProblem;
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError();
      return;
    }

    submitting.current = true;
    setProblem(null);
    setPhase("working");
    setStep("ready");

    try {
      await checkBlockchainReady({ needsSigner: true });

      setStep("hash");
      const fileHash = await calculateFileHash(file);

      const certificateData = {
        certificateId: form.certificateId.trim(),
        studentName: cleanText(form.studentName),
        registrationNumber: cleanText(form.registrationNumber),
        courseName: cleanText(form.courseName),
        institutionName: cleanText(form.institutionName),
        issueDate: form.issueDate,
        fileHash,
      };

      const receipt = await registerCertificate(certificateData, (s) => setStep(s));
      setResult({ ...receipt, certificateId: certificateData.certificateId, fileHash });
      setPhase("done");
    } catch (err) {
      setProblem(describeBlockchainError(err));
      setPhase("idle");
    } finally {
      submitting.current = false;
    }
  }

  function startOver() {
    setForm(EMPTY_FORM);
    setFile(null);
    setAgreed(false);
    setErrors({});
    setProblem(null);
    setResult(null);
    setPhase("idle");
  }

  const working = phase === "working";
  const stepIndex = STEPS.findIndex((s) => s.key === step);

  // ---------- success screen ----------
  if (phase === "done" && result) {
    return (
      <div className="container page">
        <header className="page-head">
          <h1>Register Academic Certificate</h1>
        </header>
        <div className="panel result-panel">
          <StatusCard tone="success" size="large" title="Certificate registered">
            <p>The transaction was confirmed. The certificate hash is now stored on the blockchain.</p>
          </StatusCard>
          <dl className="detail-list">
            <div>
              <dt>Certificate ID</dt>
              <dd>
                <span className="mono">{result.certificateId}</span>
                <CopyButton text={result.certificateId} label="Copy ID" />
              </dd>
            </div>
            <div>
              <dt>Transaction hash</dt>
              <dd>
                <span className="mono hash-text">{result.transactionHash}</span>
                <CopyButton text={result.transactionHash} label="Copy hash" />
              </dd>
            </div>
            <div>
              <dt>Block number</dt>
              <dd className="mono">{result.blockNumber}</dd>
            </div>
            <div>
              <dt>Certificate file hash (SHA-256)</dt>
              <dd>
                <span className="mono hash-text">{result.fileHash}</span>
              </dd>
            </div>
          </dl>
          <div className="form-actions">
            <button type="button" className="btn btn-primary" onClick={startOver}>
              Register another certificate
            </button>
            <Link to="/verify" className="btn btn-outline">
              Go to verification
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ---------- form ----------
  const checks = [
    { ok: wallet.contract.configured, text: "Smart contract configured" },
    { ok: wallet.installed, text: "MetaMask installed" },
    { ok: Boolean(wallet.address), text: "Wallet connected" },
    { ok: Boolean(wallet.network?.isCorrectNetwork), text: "Correct network selected" },
  ];

  return (
    <div className="container page">
      <header className="page-head">
        <h1>Register Academic Certificate</h1>
        <p>Register an academic certificate securely using blockchain technology.</p>
      </header>

      <div className="split">
        <form className="panel form" onSubmit={handleSubmit} noValidate ref={formRef}>
          <fieldset disabled={working}>
            <legend>Student</legend>
            <div className="grid-2">
              <Field id="studentName" label="Student full name" error={errors.studentName}>
                <input
                  id="studentName"
                  name="studentName"
                  className="input"
                  value={form.studentName}
                  onChange={updateField}
                  autoComplete="off"
                  maxLength={100}
                  aria-invalid={Boolean(errors.studentName)}
                  aria-describedby={errors.studentName ? "studentName-error" : undefined}
                />
              </Field>
              <Field id="registrationNumber" label="Student registration number" error={errors.registrationNumber}>
                <input
                  id="registrationNumber"
                  name="registrationNumber"
                  className="input"
                  value={form.registrationNumber}
                  onChange={updateField}
                  autoComplete="off"
                  maxLength={30}
                  aria-invalid={Boolean(errors.registrationNumber)}
                  aria-describedby={errors.registrationNumber ? "registrationNumber-error" : undefined}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset disabled={working}>
            <legend>Certificate</legend>
            <div className="grid-2">
              <Field
                id="certificateId"
                label="Certificate ID"
                error={errors.certificateId}
                hint="Must be unique. Anyone verifying the certificate will need it."
              >
                <input
                  id="certificateId"
                  name="certificateId"
                  className="input mono"
                  value={form.certificateId}
                  onChange={updateField}
                  autoComplete="off"
                  maxLength={64}
                  aria-invalid={Boolean(errors.certificateId)}
                  aria-describedby={errors.certificateId ? "certificateId-error" : undefined}
                />
              </Field>
              <Field id="issueDate" label="Certificate issue date" error={errors.issueDate}>
                <input
                  id="issueDate"
                  name="issueDate"
                  type="date"
                  className="input"
                  value={form.issueDate}
                  onChange={updateField}
                  max={new Date().toISOString().slice(0, 10)}
                  aria-invalid={Boolean(errors.issueDate)}
                  aria-describedby={errors.issueDate ? "issueDate-error" : undefined}
                />
              </Field>
              <Field id="courseName" label="Course / degree name" error={errors.courseName}>
                <input
                  id="courseName"
                  name="courseName"
                  className="input"
                  value={form.courseName}
                  onChange={updateField}
                  autoComplete="off"
                  maxLength={100}
                  aria-invalid={Boolean(errors.courseName)}
                  aria-describedby={errors.courseName ? "courseName-error" : undefined}
                />
              </Field>
              <Field id="institutionName" label="Institution name" error={errors.institutionName}>
                <input
                  id="institutionName"
                  name="institutionName"
                  className="input"
                  value={form.institutionName}
                  onChange={updateField}
                  autoComplete="off"
                  maxLength={100}
                  aria-invalid={Boolean(errors.institutionName)}
                  aria-describedby={errors.institutionName ? "institutionName-error" : undefined}
                />
              </Field>
            </div>
          </fieldset>

          <fieldset disabled={working}>
            <legend>Certificate file</legend>
            <FileUpload
              id="registerFile"
              label="Upload certificate PDF"
              file={file}
              busy={hashing}
              error={errors.file}
              onSelect={(f) => {
                setFile(f);
                setErrors((e) => ({ ...e, file: "" }));
              }}
              onRemove={() => setFile(null)}
            />
            {file && (previewHash || hashing) && (
              <div className="hash-preview">
                <span className="hash-preview-label">SHA-256 fingerprint of this file</span>
                {previewHash ? (
                  <>
                    <code>{previewHash}</code>
                    <CopyButton text={previewHash} label="Copy hash" />
                  </>
                ) : (
                  <LoadingSpinner size={14} label="Calculating..." />
                )}
              </div>
            )}
          </fieldset>

          <div className="field">
            <label className="check">
              <input
                type="checkbox"
                checked={agreed}
                disabled={working}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  if (errors.agreed) setErrors((er) => ({ ...er, agreed: "" }));
                }}
                aria-invalid={Boolean(errors.agreed)}
              />
              <span>
                I confirm that the certificate details are correct and I am authorized to register this certificate.
              </span>
            </label>
            {errors.agreed && (
              <p className="field-error" role="alert">
                {errors.agreed}
              </p>
            )}
          </div>

          {problem && (
            <StatusCard
              tone={problem.code === "NOT_CONFIGURED" ? "warning" : "danger"}
              title={problem.title}
              actions={
                problem.code === "NOT_CONNECTED" && wallet.installed ? (
                  <button type="button" className="btn btn-navy btn-sm" onClick={wallet.connect}>
                    Connect wallet
                  </button>
                ) : null
              }
            >
              <p>{problem.message}</p>
            </StatusCard>
          )}

          {working && (
            <ol className="progress" aria-live="polite">
              {STEPS.map((s, i) => {
                const state = i < stepIndex ? "done" : i === stepIndex ? "active" : "todo";
                return (
                  <li key={s.key} className={`progress-${state}`}>
                    {state === "done" ? (
                      <CheckCircle2 size={17} aria-hidden="true" />
                    ) : state === "active" ? (
                      <Loader2 size={17} className="spin" aria-hidden="true" />
                    ) : (
                      <Circle size={17} aria-hidden="true" />
                    )}
                    {s.label}
                  </li>
                );
              })}
            </ol>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={working}>
              {working ? "Registering\u2026" : "Register Certificate on Blockchain"}
            </button>
          </div>
        </form>

        <aside className="aside">
          <section className="panel panel-quiet">
            <h2>Connection status</h2>
            <ul className="checklist">
              {checks.map((c) => (
                <li key={c.text} className={c.ok ? "is-ok" : "is-bad"}>
                  {c.ok ? <CheckCircle2 size={18} aria-hidden="true" /> : <XCircle size={18} aria-hidden="true" />}
                  {c.text}
                </li>
              ))}
            </ul>
            {!wallet.contract.configured && (
              <p className="aside-note">
                Blockchain Not Connected &ndash; Integration Pending. Registration unlocks once the contract details
                are added to <span className="mono">contractConfig.js</span>.
              </p>
            )}
          </section>

          <section className="panel panel-quiet">
            <h2>What happens next</h2>
            <p className="aside-text">
              Your PDF stays in your browser. CertiChain calculates its SHA-256 hash, then asks MetaMask to send a
              transaction that stores the hash and the details above. The page shows success only after the blockchain
              confirms it.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
