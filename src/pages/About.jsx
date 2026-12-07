import { ArrowDown, ArrowRight, Boxes, FileUp, GitCompareArrows, Hash, ScrollText, SearchCheck } from "lucide-react";

const TECH = [
  ["React.js", "Frontend development."],
  ["Solidity", "Smart contract development."],
  ["Ethereum-compatible Blockchain", "Certificate record storage."],
  ["Ganache", "Local blockchain testing."],
  ["MetaMask", "Wallet connection."],
  ["Ethers.js", "Blockchain communication."],
  ["SHA-256", "Certificate file integrity verification."],
];

const REGISTER_FLOW = [
  { icon: FileUp, label: "Institution uploads the PDF" },
  { icon: Hash, label: "SHA-256 hash is calculated" },
  { icon: ScrollText, label: "Smart contract receives the hash and details" },
  { icon: Boxes, label: "Record is stored on the blockchain" },
];

const VERIFY_FLOW = [
  { icon: FileUp, label: "User enters the ID and uploads a PDF" },
  { icon: Hash, label: "SHA-256 hash of the upload is calculated" },
  { icon: ScrollText, label: "Original hash is read from the blockchain" },
  { icon: GitCompareArrows, label: "The two hashes are compared" },
  { icon: SearchCheck, label: "Verified, Tampered or Not Found" },
];

function FlowRow({ title, items }) {
  return (
    <div className="flow">
      <h3>{title}</h3>
      <ol>
        {items.map((item, i) => (
          <li key={item.label}>
            <div className="flow-node">
              <item.icon size={22} aria-hidden="true" />
              <span>{item.label}</span>
            </div>
            {i < items.length - 1 && (
              <>
                <ArrowRight className="flow-arrow flow-arrow-h" size={20} aria-hidden="true" />
                <ArrowDown className="flow-arrow flow-arrow-v" size={20} aria-hidden="true" />
              </>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function About() {
  return (
    <div className="container page">
      <header className="page-head">
        <h1>About CertiChain</h1>
        <p>
          CertiChain is a blockchain-based academic certificate registration and verification platform designed to
          improve the security and trustworthiness of educational credentials.
        </p>
      </header>

      <div className="about-cols">
        <section>
          <h2>The problem</h2>
          <p>
            Traditional academic certificates can be forged, modified or misused. Manual certificate verification can
            take time and requires contacting educational institutions.
          </p>
        </section>
        <section>
          <h2>Our solution</h2>
          <p>
            CertiChain uses SHA-256 cryptographic hashing and blockchain technology to verify the integrity and
            authenticity of academic certificates.
          </p>
        </section>
      </div>

      <section className="about-block">
        <h2>Technology</h2>
        <dl className="tech-defs">
          {TECH.map(([name, role]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{role}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="about-block">
        <h2>Workflow</h2>
        <div className="panel flows">
          <FlowRow title="Registering a certificate" items={REGISTER_FLOW} />
          <FlowRow title="Verifying a certificate" items={VERIFY_FLOW} />
        </div>
      </section>
    </div>
  );
}
