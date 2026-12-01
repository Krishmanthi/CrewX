import { useState } from 'react';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';

type AppView = 'landing' | 'login' | 'forgot-password';

function App() {
  const [view, setView] = useState<AppView>('landing');

  if (view === 'forgot-password') {
    return <ForgotPasswordPage onBackToLogin={() => setView('login')} />;
  }

  if (view === 'login') {
    return (
      <LoginPage
        onForgotPassword={() => setView('forgot-password')}
        onBackToHome={() => setView('landing')}
      />
    );
  }

  return (
    <LandingPage
      onSignIn={() => setView('login')}
      onForgotPassword={() => setView('forgot-password')}
    />
  );
}

export default App;
