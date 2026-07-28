import { AuthProvider } from './auth';
import { Dashboard } from './components/Dashboard';

// NOTE: Login is temporarily bypassed so the dashboard can be viewed without
// signing in. AuthProvider stays mounted so components that call useAuth()
// (e.g. Dashboard's header/logout) keep working — `user` will just be null.
// To restore the login gate, revert to the `Gate` component that rendered
// `user ? <Dashboard /> : <Login />`.
export function App() {
  return (
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  );
}
