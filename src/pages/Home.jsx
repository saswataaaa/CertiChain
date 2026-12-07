import { Link } from "react-router-dom";
import { BadgeCheck, Eye, FilePlus2, FileWarning, Hash, Lock, ScanSearch, ShieldCheck, Zap } from "lucide-react";
import FeatureCard from "../components/FeatureCard";

const STEPS = [
  {
    title: "Certificate Registration",
    text: "An authorized institution enters the student details and uploads the original certificate PDF.",
  },
  {
    title: "SHA-256 Hashing",
    text: "The website calculates a unique cryptographic hash of the PDF, right in the browser.",
  },
  {
    title: "Blockchain Storage",
    text: "The hash and the necessary certificate details are stored through a blockchain smart contract.",
  },
  {
    title: "Certificate Verification",
    text: "Anyone can upload a certificate later and have it checked against the original blockchain record.",
  },
];

const FEATURES = [
  { icon: Lock, title: "Blockchain Security", text: "Records live on a blockchain, so a registered entry cannot be quietly edited or removed." },
  { icon: BadgeCheck, title: "Certificate Authenticity", text: "A match with the registered record shows the file is the one the institution issued." },
  { icon: Hash, title: "SHA-256 Hashing", text: "Each PDF gets a fingerprint. Change a single character and the fingerprint changes completely." },
  { icon: FileWarning, title: "Tamper Detection", text: "A modified or forged file is flagged straight away because its hash no longer matches." },
  { icon: Eye, title: "Transparent Verification", text: "The result shows both hashes, so you can see exactly why a certificate passed or failed." },
  { icon: Zap, title: "Fast Verification", text: "Enter the certificate ID, drop in the PDF and get an answer without contacting the institution." },
];

const TECH = ["React.js", "Solidity", "Ethereum-compatible blockchain", "Ganache", "MetaMask", "Ethers.js", "SHA-256"];
function CertificatePreview() {
  return (
    <figure className="cert-wrap">
      <div className="cert" aria-hidden="true">
        <p className="cert-inst">Sample Institute of Technology</p>
        <h2 className="cert-title">Certificate of Completion</h2>
        <p className="cert-small">This is to certify that</p>
        <p className="cert-name">Ananya Rout</p>
        <p className="cert-small">has completed the degree of</p>
        <p className="cert-course">Bachelor of Technology, Computer Science</p>
        <div className="cert-foot">
          <div className="cert-sign">
            <span />
            <small>Registrar</small>
          </div>
          <div className="cert-seal">
            <ShieldCheck size={30} />
          </div>
        </div>
      </div>
      <div className="cert-hash">
        <span className="cert-hash-label">SHA-256 of this PDF</span>
        <code>6fc1ecd38aebf70a585ec040840d28593244588eaf94296ea492b9c100eac6d8</code>
        <span className="cert-hash-match">
          <span className="dot dot-green" /> Matches the blockchain record
        </span>
      </div>
      <figcaption>Illustration with sample data.</figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1>Trust Every Certificate. Verify with Blockchain.</h1>
            <p className="hero-sub">
              Secure academic credentials through blockchain technology and cryptographic verification. Protect
              certificates from forgery and unauthorized modifications.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary btn-lg">
                <FilePlus2 size={19} aria-hidden="true" /> Register Certificate
              </Link>
              <Link to="/verify" className="btn btn-outline btn-lg">
                <ScanSearch size={19} aria-hidden="true" /> Verify Certificate
              </Link>
            </div>
          </div>
          <CertificatePreview />
        </div>
      </section>

      <section className="section">
        <div className="container how">
          <div className="how-intro">
            <h2>How it works</h2>
            <p>
              Four steps take a paper credential from the institution to a record anyone can check. The PDF itself is
              never uploaded anywhere; only its hash is stored.
            </p>
          </div>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="step-num">{i + 1}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-tint">
        <div className="container">
          <h2 className="section-title">Why use CertiChain</h2>
          <div className="features">
            {FEATURES.map((f) => (
              <FeatureCard key={f.title} icon={f.icon} title={f.title}>
                {f.text}
              </FeatureCard>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Technology stack</h2>
          <ul className="tech-list">
            {TECH.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
