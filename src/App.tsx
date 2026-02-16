import { Routes, Route } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { StreamsProvider } from '@/context/StreamsContext';
import { Layout } from '@/components/Layout';
import { Dashboard } from '@/components/Dashboard';
import { Streams } from '@/components/Streams';
import { Settings } from '@/components/Settings';

function App() {
  return (
    <AppProvider>
      <StreamsProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="streams" element={<Streams />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </StreamsProvider>
    </AppProvider>
  );
}

export default App;
