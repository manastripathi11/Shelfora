import { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { BookOpen, Clock, CreditCard, History as HistoryIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DashboardCard = ({ title, value, icon: Icon, colorClass }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="card p-6"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
      </div>
      <div className={`p-4 rounded-xl ${colorClass}`}>
        <Icon className="w-8 h-8" />
      </div>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({
    activeBorrows: 0,
    historyCount: 0,
    totalAmountDue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const { data } = await api.get('/dashboard/summary');
        setSummary(data.data);
      } catch (error) {
        console.error('Failed to fetch summary', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.name}! 👋</h1>
        <p className="text-gray-500 mt-1">Here's your library borrowing summary.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <DashboardCard
          title="Active Borrows"
          value={summary.activeBorrows}
          icon={Clock}
          colorClass="bg-blue-50 text-blue-600"
        />
        <DashboardCard
          title="Total Amount Due"
          value={`₹${summary.totalAmountDue.toFixed(2)}`}
          icon={CreditCard}
          colorClass="bg-red-50 text-red-600"
        />
        <DashboardCard
          title="Books Returned"
          value={summary.historyCount}
          icon={HistoryIcon}
          colorClass="bg-primary-50 text-primary-600"
        />
      </div>

      {/* Placeholder for recent activity or promotions if needed */}
      <div className="card p-8 bg-gradient-to-r from-primary-600 to-primary-800 text-white border-0">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold mb-2">Explore New Books</h2>
          <p className="text-primary-100 mb-6">Discover our predefined repository of 20 classic books. Start borrowing today!</p>
          <a href="/books" className="inline-block bg-white text-primary-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors">
            Browse Repository
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
