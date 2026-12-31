import Link from "next/link";
export default function Missing() {
  return (
    <div className="wrap blockspace">
      <span className="tag">404</span>
      <h1>Page not found</h1>
      <p>Check the address or browse our services.</p>
      <Link className="btn" href="/services">
        View services
      </Link>
    </div>
  );
}
