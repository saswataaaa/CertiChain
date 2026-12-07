import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Link to="/" className="brand brand-light" aria-label="CertiChain home">
            <span className="brand-mark">
              <ShieldCheck size={20} aria-hidden="true" />
            </span>
            <span className="brand-name">CertiChain</span>
          </Link>
          <p>
            A college project that registers academic certificates on a blockchain and checks later copies against the
            original record.
          </p>
        </div>

        <div>
          <h4>Pages</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/register">Register Certificate</Link></li>
            <li><Link to="/verify">Verify Certificate</Link></li>
            <li><Link to="/about">About</Link></li>
          </ul>
        </div>

        <div>
          <h4>Built with</h4>
          <p className="footer-tech">
            React and Vite for the website, Ethers.js and MetaMask for wallet access, a Solidity smart contract on an
            Ethereum-compatible chain (Ganache for testing), and SHA-256 for file fingerprints.
          </p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>&copy; {new Date().getFullYear()} CertiChain. Academic project, not for production use.</span>
      </div>
    </footer>
  );
}
