import { useState, useEffect } from 'react';
import api from '../api/axios';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, DollarSign, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

const Borrows = () => {
  const [activeBorrows, setActiveBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBorrow, setSelectedBorrow] = useState(null);
  const [summary, setSummary] = useState(null);
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split('T')[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [returning, setReturning] = useState(false);

  useEffect(() => {
    fetchActiveBorrows();
  }, []);

  useEffect(() => {
    if (isModalOpen && selectedBorrow) {
      const timer = setTimeout(() => {
        fetchSummary(selectedBorrow._id, returnDate);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [returnDate, isModalOpen, selectedBorrow]);

  const fetchActiveBorrows = async () => {
    try {
      const { data } = await api.get('/borrows/active');
      setActiveBorrows(data.data);
    } catch (error) {
      toast.error('Failed to load active borrows');
    } finally {
      setLoading(false);
    }
  };

  const openReturnModal = async (borrow) => {
    setSelectedBorrow(borrow);
    setIsModalOpen(true);
    fetchSummary(borrow._id);
  };

  const fetchSummary = async (borrowId, date) => {
    try {
      const query = date ? `?returnDate=${date}` : '';
      const { data } = await api.get(`/borrows/${borrowId}/summary${query}`);
      setSummary(data.data);
    } catch (error) {
      toast.error('Failed to fetch summary');
    }
  };

  const handleReturn = async () => {
    setReturning(true);
    try {
      await api.post(`/borrows/${selectedBorrow._id}/submit`, { returnDate });
      toast.success('Book returned successfully!');
      setIsModalOpen(false);
      fetchActiveBorrows();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to return book');
    } finally {
      setReturning(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Active Borrows</h1>
          <p className="text-gray-500 mt-1">Manage your currently borrowed books</p>
        </div>
      </div>

      {activeBorrows.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">No active borrows</h3>
          <p className="text-gray-500 mt-1 mb-6">You haven't borrowed any books yet.</p>
          <a href="/books" className="btn-primary inline-flex">Browse Books</a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {activeBorrows.map((borrow, index) => (
            <motion.div
              key={borrow._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card flex flex-col"
            >
              <div className="p-6 border-b border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{borrow.book?.title}</h3>
                    <p className="text-sm text-gray-500">{borrow.book?.author}</p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Active
                  </span>
                </div>
                
                <div className="space-y-3 mt-6">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-3 text-gray-400" />
                    <span className="w-20">Borrowed:</span>
                    <span className="font-medium text-gray-900">{format(new Date(borrow.borrowDate), 'MMM dd, yyyy')}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <AlertCircle className="w-4 h-4 mr-3 text-orange-400" />
                    <span className="w-20">Due Date:</span>
                    <span className="font-medium text-orange-600">{format(new Date(borrow.dueDate), 'MMM dd, yyyy')}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <DollarSign className="w-4 h-4 mr-3 text-gray-400" />
                    <span className="w-20">Initial Cost:</span>
                    <span className="font-medium text-gray-900">₹{borrow.totalCost}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-gray-50 mt-auto">
                <button
                  onClick={() => openReturnModal(borrow)}
                  className="w-full btn-primary py-2"
                >
                  Return Book
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Return Modal */}
      {isModalOpen && selectedBorrow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Return Book</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                &times;
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900">{selectedBorrow.book?.title}</h4>
                <p className="text-sm text-gray-500">Due: {format(new Date(selectedBorrow.dueDate), 'MMM dd, yyyy')}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Return Date (Mocking manual return)
                </label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => {
                    setReturnDate(e.target.value);
                  }}
                  className="input-field"
                />
              </div>

              {summary ? (
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Initial Cost:</span>
                    <span className="text-sm font-medium">₹{summary.borrow.totalCost}</span>
                  </div>
                  {summary.overdueDays > 0 && (
                    <>
                      <div className="flex justify-between items-center text-red-600">
                        <span className="text-sm">Overdue Days:</span>
                        <span className="text-sm font-medium">{summary.overdueDays}</span>
                      </div>
                      <div className="flex justify-between items-center text-red-600">
                        <span className="text-sm">Overdue Fine:</span>
                        <span className="text-sm font-medium">₹{summary.overdueCost}</span>
                      </div>
                    </>
                  )}
                  <div className="pt-2 border-t border-gray-200 flex justify-between items-center mt-2">
                    <span className="font-semibold text-gray-900">Final Amount Due:</span>
                    <span className="font-bold text-primary-600 text-lg">₹{summary.finalAmount}</span>
                  </div>
                </div>
              ) : (
                <div className="animate-pulse bg-gray-100 h-24 rounded-xl"></div>
              )}
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleReturn}
                disabled={returning}
                className="btn-primary"
              >
                {returning ? 'Processing...' : 'Confirm Return'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Borrows;
