import { AuthProvider, useAuth } from './auth';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';

function Gate() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="screen-center">
        <div className="spinner" />
      </div>
    );
  }
  return user ? <Dashboard /> : <Login />;
}

export function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
