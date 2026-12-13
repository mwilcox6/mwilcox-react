
import { Link } from 'react-router';

function NotFoundPage() {
  return (
    <section>
      <h2>404 - Page Not Found</h2>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/">Return Home</Link>
    </section>
  );
}

export default NotFoundPage;
