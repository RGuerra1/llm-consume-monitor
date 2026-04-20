import { useState } from 'react';
import { Header } from './components/Header';
import { UsageCard } from './components/UsageCard';
import { StatusFooter } from './components/StatusFooter';
import { Settings } from './components/Settings';
import { useUsageData } from './hooks/useUsageData';

export default function App() {
  const { data, lastUpdate, refresh, login } = useUsageData();
  const [showSettings, setShowSettings] = useState(false);
  const [warningThreshold, setWarningThreshold] = useState(80);

  // Keep threshold in sync when settings saved
  const handleSettingsClose = () => {
    window.api?.getSettings().then(s => setWarningThreshold(s.warningThreshold));
    setShowSettings(false);
  };

  return (
    <div style={appStyle}>
      <Header onRefresh={refresh} onSettingsToggle={() => setShowSettings(v => !v)} />

      {showSettings ? (
        <Settings onClose={handleSettingsClose} />
      ) : (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <UsageCard
            usage={data.claude}
            accentColor="#e67e22"
            warningThreshold={warningThreshold}
            onLogin={() => login('claude')}
          />

          <div style={{ borderTop: '1px solid #2a2a2a', margin: '0 16px' }} />

          <UsageCard
            usage={data.openai}
            accentColor="#27ae60"
            warningThreshold={warningThreshold}
            onLogin={() => login('openai')}
          />
        </div>
      )}

      <StatusFooter
        lastUpdate={lastUpdate}
        claudeLoggedIn={data.claude.isLoggedIn}
        openaiLoggedIn={data.openai.isLoggedIn}
        onLoginClaude={() => login('claude')}
        onLoginOpenAI={() => login('openai')}
      />
    </div>
  );
}

const appStyle: React.CSSProperties = {
  width: '400px',
  height: '440px',
  background: '#1a1a1a',
  color: '#e0e0e0',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  userSelect: 'none',
};
