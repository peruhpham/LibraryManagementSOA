import React, { useState, useMemo } from 'react';
import { RotateCcw, ShieldCheck, History, QrCode, UserCheck, Calendar, Filter, AlertCircle } from 'lucide-react';
import { createLoan, returnBook } from '../../api/libraryApi';

const LoanManager = ({ books, bookItems, readers, loans, refreshData }) => {
  const [form, setForm] = useState({ readerId: '', bookItemId: '', durationDays: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState('ALL'); // Trạng thái bộ lọc: ALL, BORROWED, OVERDUE, RETURNED

  const formatDateTime = (dateString) => {
    if (!dateString) return 'Chưa có thông tin';
    return new Date(dateString).toLocaleString('vi-VN', {
      hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric'
    });
  };

  const handleBorrow = async () => {
    if (!form.readerId || !form.bookItemId) {
      return alert("Vui lòng chọn đầy đủ Độc giả và Mã vạch sách!");
    }
    setIsSubmitting(true);
    try {
      await createLoan(form); // API tự gửi durationDays
      alert("Tạo phiếu mượn thành công!");
      setForm({ readerId: '', bookItemId: '', durationDays: '' }); 
      refreshData();
    } catch (err) { 
      alert("Lỗi giao dịch: " + (err.response?.data?.message || "Hệ thống bận")); 
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturn = async (loanId) => {
    if (window.confirm("Xác nhận độc giả đã trả lại cuốn sách này nguyên vẹn?")) {
      try {
        await returnBook(loanId);
        alert("Trả sách thành công!");
        refreshData();
      } catch (err) { alert("Lỗi khi trả sách"); }
    }
  };

  const availableItems = bookItems.filter(item => item.status === 'AVAILABLE');

  // --- LOGIC: BỘ LỌC VÀ TÍNH TOÁN QUÁ HẠN ---
  const processedLoans = useMemo(() => {
    const now = new Date();
    
    // Bước 1: Duyệt qua toàn bộ phiếu để tính trạng thái quá hạn
    const enrichedLoans = [...loans].reverse().map(loan => {
      let isOverdue = false;
      let overdueDays = 0;
      
      if (loan.status === 'BORROWED' && loan.dueDate) {
        const dueDate = new Date(loan.dueDate);
        if (now > dueDate) {
          isOverdue = true;
          overdueDays = Math.ceil((now - dueDate) / (1000 * 60 * 60 * 24));
        }
      }
      return { ...loan, isOverdue, overdueDays };
    });

    // Bước 2: Lọc danh sách theo yêu cầu người dùng
    if (filter === 'BORROWED') return enrichedLoans.filter(l => l.status === 'BORROWED' && !l.isOverdue);
    if (filter === 'OVERDUE') return enrichedLoans.filter(l => l.isOverdue);
    if (filter === 'RETURNED') return enrichedLoans.filter(l => l.status === 'RETURNED');
    
    return enrichedLoans; // filter === 'ALL'
  }, [loans, filter]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* TẠO PHIẾU MƯỢN MỚI */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center mb-6">
          <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center mr-4">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Quầy Giao Dịch Mượn Sách</h2>
            <p className="text-sm text-slate-500">Thiết lập thời hạn hoặc để trống (Mặc định 3 tháng)</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-1">
            <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <select 
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none font-medium text-slate-700" 
              value={form.readerId} onChange={e => setForm({ ...form, readerId: e.target.value })}
            >
              <option value="">-- Chọn Độc giả --</option>
              {readers.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>

          <div className="relative md:col-span-1">
            <QrCode className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <select 
              className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl bg-slate-50 outline-none font-medium text-slate-700" 
              value={form.bookItemId} onChange={e => setForm({ ...form, bookItemId: e.target.value })}
            >
              <option value="">-- Quét Barcode --</option>
              {availableItems.map(item => {
                const book = books.find(b => b.id === item.bookId);
                return <option key={item.id} value={item.id}>[{item.barcode}] {book?.title}</option>
              })}
            </select>
          </div>

          <div className="relative md:col-span-1">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400" size={18} />
            <input 
              type="number" min="1"
              className="w-full pl-11 pr-4 py-3 border border-indigo-200 rounded-xl bg-indigo-50/50 outline-none font-bold text-indigo-700 placeholder:text-indigo-300" 
              placeholder="Số ngày mượn (Tùy chọn)"
              value={form.durationDays} onChange={e => setForm({ ...form, durationDays: e.target.value })}
            />
          </div>

          <button 
            onClick={handleBorrow} 
            disabled={isSubmitting}
            className="md:col-span-1 bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-md flex items-center justify-center disabled:opacity-70"
          >
            {isSubmitting ? 'Đang xử lý...' : 'Xác nhận'}
          </button>
        </div>
      </div>

      {/* LỊCH SỬ GIAO DỊCH VỚI BỘ LỌC */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b bg-slate-50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center">
            <History className="text-slate-400 mr-3" size={20} />
            <h2 className="font-bold text-lg text-slate-800">Quản lý Phiếu mượn</h2>
          </div>
          
          {/* THANH BỘ LỌC (TOOLBAR) */}
          <div className="flex items-center space-x-2 bg-slate-200/50 p-1 rounded-lg">
            <Filter size={16} className="text-slate-400 ml-2" />
            <select 
              value={filter} onChange={e => setFilter(e.target.value)}
              className="bg-transparent border-none text-sm font-bold text-slate-600 focus:ring-0 cursor-pointer outline-none"
            >
              <option value="ALL">Tất cả giao dịch</option>
              <option value="BORROWED">Đang mượn (Trong hạn)</option>
              <option value="OVERDUE">Quá hạn (Cần thu hồi)</option>
              <option value="RETURNED">Đã trả sách</option>
            </select>
          </div>
        </div>
        
        <table className="w-full text-left">
          <thead className="bg-white text-slate-500 text-xs font-bold border-b border-slate-100 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Mã Phiếu</th>
              <th className="px-6 py-4">Chi tiết Sách</th>
              <th className="px-6 py-4">Độc giả</th>
              <th className="px-6 py-4 text-center">Thời hạn (Due Date)</th>
              <th className="px-6 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {processedLoans.length === 0 ? (
               <tr><td colSpan="5" className="text-center py-10 text-slate-400">Không có dữ liệu phù hợp với bộ lọc.</td></tr>
            ) : (
               processedLoans.map(loan => {
                  const reader = readers.find(r => r.id === loan.readerId);
                  const bookItem = bookItems.find(i => i.id === loan.bookItemId);
                  const parentBook = books.find(b => b.id === bookItem?.bookId);
                  const isReturned = loan.status === 'RETURNED';

                  return (
                    <tr key={loan.id} className={`transition-colors ${loan.isOverdue ? 'bg-rose-50/30' : 'hover:bg-slate-50'}`}>
                        <td className="px-6 py-4 font-mono text-xs font-bold text-slate-500">
                          #{loan.id.substring(0, 8).toUpperCase()}
                        </td>
                        
                        <td className="px-6 py-4">
                            <p className="font-bold text-slate-800 text-sm">{parentBook?.title}</p>
                            <span className="text-[10px] font-mono text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                              {bookItem?.barcode}
                            </span>
                        </td>
                        
                        <td className="px-6 py-4 font-bold text-slate-700 text-sm">
                            {reader?.name}
                        </td>
                        
                        <td className="px-6 py-4 text-center">
                            <div className="flex flex-col items-center">
                              {isReturned ? (
                                <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase mb-1 border border-emerald-100">
                                  Đã trả lúc: {formatDateTime(loan.returnDate)}
                                </span>
                              ) : loan.isOverdue ? (
                                <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase mb-1 border border-rose-200 flex items-center">
                                  <AlertCircle size={12} className="mr-1"/> Quá hạn {loan.overdueDays} ngày
                                </span>
                              ) : (
                                <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase mb-1 border border-amber-200">
                                  Đang mượn
                                </span>
                              )}
                              
                              <p className="text-[11px] text-slate-500 font-medium">
                                <span className="font-bold text-slate-400">Hạn chót:</span> {loan.dueDate ? formatDateTime(loan.dueDate) : 'Không xác định'}
                              </p>
                            </div>
                        </td>
                        
                        <td className="px-6 py-4 text-right">
                            {!isReturned && (
                                <button
                                    onClick={() => handleReturn(loan.id)}
                                    className={`bg-white border hover:text-white px-4 py-2 rounded-lg flex items-center ml-auto font-bold text-xs transition-all shadow-sm ${
                                      loan.isOverdue ? 'border-rose-300 text-rose-600 hover:bg-rose-600' : 'border-indigo-200 text-indigo-600 hover:bg-indigo-600'
                                    }`}
                                >
                                    <RotateCcw size={14} className="mr-2" /> Thu hồi
                                </button>
                            )}
                        </td>
                    </tr>
                  )
               })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LoanManager;