import { useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';

type AuthView = 'login' | 'forgot-password';

function App() {
  const [view, setView] = useState<AuthView>('login');

  if (view === 'forgot-password') {
    return <ForgotPasswordPage onBackToLogin={() => setView('login')} />;
  }

  return <LoginPage onForgotPassword={() => setView('forgot-password')} />;
}

export default App;
