import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-x py-28 text-center">
      <p className="font-display text-7xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">This page left the party early</h1>
      <p className="mt-2 text-zinc-500">The event or page you're looking for doesn't exist or is no longer available.</p>
      <Link to="/" className="btn btn-primary mt-8">Back to home</Link>
    </div>
  );
}
