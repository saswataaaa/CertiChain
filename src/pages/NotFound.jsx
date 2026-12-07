import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="container page-head" style={{ paddingBlock: "96px" }}>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 24 }}>
        Back to home
      </Link>
    </section>
  );
}
