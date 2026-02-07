import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { SalesDashboard } from './pages/SalesDashboard';
import { AnalyticsDashboard } from './pages/AnalyticsDashboard';
import { LeadIngestion } from './pages/LeadIngestion';
import { Navigation } from './components/Layout/Navigation';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<'sales' | 'analytics' | 'ingestion'>('sales');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
      {currentPage === 'sales' && <SalesDashboard />}
      {currentPage === 'analytics' && <AnalyticsDashboard />}
      {currentPage === 'ingestion' && <LeadIngestion />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
