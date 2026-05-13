import { useState, useEffect } from 'react';
import api from '../api/axios';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Book, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Books = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState(null);
  const [borrowDays, setBorrowDays] = useState(7);
  const [calculatedCost, setCalculatedCost] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [borrowing, setBorrowing] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const { data } = await api.get('/books');
        setBooks(data.data);
      } catch (error) {
        toast.error('Failed to load books');
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, []);

  const openBorrowModal = async (book) => {
    try {
      // Validate first
      await api.post('/borrow/validate', { bookId: book.id });
      setSelectedBook(book);
      setBorrowDays(7); // Default
      setIsModalOpen(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cannot borrow this book');
    }
  };

  useEffect(() => {
    if (!selectedBook || !isModalOpen) return;

    if (borrowDays < 1 || borrowDays > 30 || isNaN(borrowDays)) {
      setCalculatedCost(null);
      return;
    }

    const abortController = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.post('/borrow/calculate', { 
          bookId: selectedBook.id, 
          days: borrowDays 
        }, {
          signal: abortController.signal
        });
        setCalculatedCost(data.data);
      } catch (error) {
        if (error.name !== 'CanceledError') {
          toast.error(error.response?.data?.message || 'Calculation failed');
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      abortController.abort();
    };
  }, [borrowDays, selectedBook, isModalOpen]);

  const handleDaysChange = (e) => {
    const val = parseInt(e.target.value);
    setBorrowDays(isNaN(val) ? '' : val);
  };

  const handleBorrow = async () => {
    setBorrowing(true);
    try {
      await api.post('/borrow', { bookId: selectedBook.id, days: borrowDays });
      toast.success('Book borrowed successfully!');
      setIsModalOpen(false);
      navigate('/borrows');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to borrow book');
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Books Repository</h1>
          <p className="text-gray-500 mt-1">Browse and borrow from our collection</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {books.map((book, index) => (
          <motion.div
            key={book.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="card flex flex-col hover:shadow-md transition-shadow"
          >
            <div className="p-6 flex-1 flex flex-col">
              <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mb-4 text-primary-600">
                <Book className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{book.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{book.author}</p>
              
              <div className="mt-auto space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <DollarSign className="w-4 h-4 mr-2 text-gray-400" />
                  ₹{book.pricePerDay}/day
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2 text-red-400" />
                  ₹{book.overduePerDay}/day (Overdue)
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50">
              <button
                onClick={() => openBorrowModal(book)}
                className="w-full btn-primary py-2 text-sm"
              >
                Borrow Book
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Borrow Modal */}
      {isModalOpen && selectedBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Borrow Book</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                &times;
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900">{selectedBook.title}</h4>
                <p className="text-sm text-gray-500">by {selectedBook.author}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Borrow Duration (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={borrowDays}
                  onChange={handleDaysChange}
                  className="input-field"
                />
                <p className="text-xs text-gray-500 mt-2">Maximum 30 days allowed.</p>
              </div>

              {calculatedCost && (
                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Rate:</span>
                    <span className="text-sm font-medium">₹{calculatedCost.pricePerDay}/day</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-600">Days:</span>
                    <span className="text-sm font-medium">{calculatedCost.days}</span>
                  </div>
                  <div className="pt-2 border-t border-gray-200 flex justify-between items-center mt-2">
                    <span className="font-semibold text-gray-900">Total Cost:</span>
                    <span className="font-bold text-primary-600 text-lg">₹{calculatedCost.totalCost}</span>
                  </div>
                </div>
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
                onClick={handleBorrow}
                disabled={borrowing || borrowDays < 1 || borrowDays > 30}
                className="btn-primary"
              >
                {borrowing ? 'Confirming...' : 'Confirm Borrow'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Books;
