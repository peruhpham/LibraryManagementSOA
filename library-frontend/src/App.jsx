import React, { useState, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import BookManager from './features/books/BookManager';
import ReaderManager from './features/readers/ReaderManager';
import LoanManager from './features/loans/LoanManager';
import { fetchBooks, fetchBookItems, fetchReaders, fetchLoans } from './api/libraryApi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Clock, AlertTriangle, BellRing, Activity } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState({ books: [], bookItems: [], readers: [], loans: [] });
  const [loading, setLoading] = useState(true);


  // 1. Định nghĩa hàm xử lý ở phía trên
  const handleBulkEmail = () => {
    // Sau này khi viết Backend xong, bạn sẽ gọi axios.post('/emails/bulk-remind') ở đây
    alert("🚧 HỆ THỐNG ĐANG PHÁT TRIỂN:\nTính năng gửi mail tự động qua SMTP đang được tích hợp.");
  };

  // STATE MỚI: Quản lý bộ lọc thời gian cho biểu đồ
  const [chartTimeframe, setChartTimeframe] = useState('dayOfWeek');

  const loadData = async () => {
    try {
      const [resBooks, resItems, resReaders, resLoans] = await Promise.all([
        fetchBooks(), fetchBookItems(), fetchReaders(), fetchLoans()
      ]);
      setData({
        books: resBooks.data,
        bookItems: resItems.data,
        readers: resReaders.data,
        loans: resLoans.data
      });
    } catch (err) {
      console.error("Lỗi kết nối Backend", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // --- LOGIC: XỬ LÝ DỮ LIỆU BIỂU ĐỒ ĐỘNG ---
  const chartData = useMemo(() => {
    let buckets = [];

    // 1. Khởi tạo các nhóm (Buckets) tùy theo bộ lọc
    if (chartTimeframe === 'hour') {
      buckets = Array.from({ length: 24 }, (_, i) => ({ name: `${i}h`, borrows: 0 }));
    } else if (chartTimeframe === 'dayOfWeek') {
      buckets = [
        { name: 'CN', borrows: 0 }, { name: 'T2', borrows: 0 }, { name: 'T3', borrows: 0 },
        { name: 'T4', borrows: 0 }, { name: 'T5', borrows: 0 }, { name: 'T6', borrows: 0 }, { name: 'T7', borrows: 0 }
      ];
    } else if (chartTimeframe === 'weekOfMonth') {
      buckets = [
        { name: 'Tuần 1', borrows: 0 }, { name: 'Tuần 2', borrows: 0 },
        { name: 'Tuần 3', borrows: 0 }, { name: 'Tuần 4', borrows: 0 }, { name: 'Tuần 5', borrows: 0 }
      ];
    } else if (chartTimeframe === 'month') {
      buckets = [
        { name: 'T1', borrows: 0 }, { name: 'T2', borrows: 0 }, { name: 'T3', borrows: 0 }, { name: 'T4', borrows: 0 },
        { name: 'T5', borrows: 0 }, { name: 'T6', borrows: 0 }, { name: 'T7', borrows: 0 }, { name: 'T8', borrows: 0 },
        { name: 'T9', borrows: 0 }, { name: 'T10', borrows: 0 }, { name: 'T11', borrows: 0 }, { name: 'T12', borrows: 0 }
      ];
    }

    // 2. Nhồi dữ liệu từ loans vào các Buckets
    data.loans.forEach(loan => {
      if (!loan.borrowDate) return;
      const d = new Date(loan.borrowDate);

      if (chartTimeframe === 'hour') {
        buckets[d.getHours()].borrows += 1;
      } else if (chartTimeframe === 'dayOfWeek') {
        buckets[d.getDay()].borrows += 1;
      } else if (chartTimeframe === 'weekOfMonth') {
        const weekIndex = Math.floor((d.getDate() - 1) / 7);
        if (weekIndex < 5) buckets[weekIndex].borrows += 1;
      } else if (chartTimeframe === 'month') {
        buckets[d.getMonth()].borrows += 1;
      }
    });

    return buckets;
  }, [data.loans, chartTimeframe]);

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-indigo-600">Đang khởi động hệ thống...</div>;

  const borrowedBooksCount = data.loans.filter(l => l.status === 'BORROWED').length;

  const MAX_BORROW_DAYS = 14;
  const overdueLoans = data.loans.filter(loan => {
    if (loan.status !== 'BORROWED') return false;
    const borrowDate = new Date(loan.borrowDate);
    const diffTime = Math.abs(new Date() - borrowDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    loan.overdueDays = diffDays - MAX_BORROW_DAYS;
    return loan.overdueDays > 0;
  });

  return (
    <div className="flex min-h-screen bg-slate-100 font-sans text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 p-10 overflow-y-auto">
        <header className="flex justify-between items-center mb-10 border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
            {activeTab === 'dashboard' && 'Tổng quan Hệ thống'}
            {activeTab === 'books' && 'Quản lý Tài nguyên Sách'}
            {activeTab === 'readers' && 'Quản lý Độc giả'}
            {activeTab === 'loans' && 'Giao dịch Mượn & Trả (SOA)'}
          </h1>
        </header>

        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* THỐNG KÊ NHANH */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <StatCard label="Tổng tài nguyên sách" value={data.books.length} color="indigo" />
              <StatCard label="Số lượng độc giả" value={data.readers.length} color="emerald" />
              <StatCard label="Đang cho mượn" value={borrowedBooksCount} color="amber" />
            </div>

            {/* DÒNG 2: BIỂU ĐỒ & HOẠT ĐỘNG */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* BIỂU ĐỒ ĐỘNG */}
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center">
                    <Activity size={20} className="mr-2 text-indigo-500" /> Tần suất mượn sách
                  </h2>
                  <select
                    className="p-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-700 cursor-pointer"
                    value={chartTimeframe}
                    onChange={(e) => setChartTimeframe(e.target.value)}
                  >
                    <option value="hour">Theo Giờ trong ngày</option>
                    <option value="dayOfWeek">Theo Ngày trong tuần</option>
                    <option value="weekOfMonth">Theo Tuần trong tháng</option>
                    <option value="month">Theo Tháng trong năm</option>
                  </select>
                </div>

                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} allowDecimals={false} />
                      <Tooltip
                        cursor={{ fill: '#F8FAFC' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        labelStyle={{ fontWeight: 'bold', color: '#1E293B', marginBottom: '4px' }}
                      />
                      <Bar dataKey="borrows" name="Số lượt mượn" fill="#4F46E5" radius={[4, 4, 0, 0]} animationDuration={1000} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* HOẠT ĐỘNG GẦN ĐÂY (ĐÃ SỬA LỖI BOOK-ITEM) */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
                <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center">
                  <Clock size={20} className="mr-2 text-slate-400" /> Giao dịch mới nhất
                </h2>
                <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                  {data.loans.length === 0 ? (
                    <p className="text-sm text-slate-400 text-center mt-10">Chưa có giao dịch nào</p>
                  ) : (
                    data.loans.slice(-5).reverse().map(loan => {
                      // Đã nâng cấp logic tìm sách theo kiến trúc Item-Level
                      const bookItem = data.bookItems.find(i => i.id === loan.bookItemId);
                      const book = data.books.find(b => b.id === bookItem?.bookId);
                      const reader = data.readers.find(r => r.id === loan.readerId);
                      const isBorrowed = loan.status === 'BORROWED';

                      return (
                        <div key={loan.id} className="flex items-start space-x-3 pb-3 border-b border-slate-50 last:border-0">
                          <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${isBorrowed ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                          <div>
                            <p className="text-sm text-slate-700 leading-snug">
                              <span className="font-bold">{reader?.name || 'Độc giả'}</span> vừa {isBorrowed ? 'mượn' : 'trả'} cuốn <span className="font-medium italic">{book?.title || 'sách'}</span>
                            </p>
                            <p className="text-xs text-slate-400 mt-1">{new Date(loan.borrowDate).toLocaleString('vi-VN')}</p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* CẢNH BÁO SÁCH QUÁ HẠN (ĐÃ SỬA LỖI BOOK-ITEM) */}
            <div className="bg-white rounded-2xl shadow-sm border border-rose-200 overflow-hidden">
              <div className="p-6 border-b border-rose-100 bg-rose-50 flex justify-between items-center">
                <h2 className="text-lg font-bold text-rose-700 flex items-center">
                  <AlertTriangle size={20} className="mr-2" />
                  Cảnh báo: Sách quá hạn chưa trả ({overdueLoans.length})
                </h2>
                {/* <button className="text-sm font-bold text-rose-600 bg-white px-4 py-2 rounded-lg border border-rose-200 hover:bg-rose-100 transition shadow-sm">
                  Gửi Email nhắc nhở hàng loạt
                </button> */}
                {/* // 2. Gắn vào button trong JSX */}
                <button
                  onClick={handleBulkEmail}
                  className="text-sm font-bold text-rose-600 bg-white px-4 py-2 rounded-lg border border-rose-200 hover:bg-rose-100 transition shadow-sm active:scale-95"
                >
                  Gửi Email nhắc nhở hàng loạt
                </button>
              </div>

              <div className="p-0">
                {overdueLoans.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 font-medium">
                    🎉 Tuyệt vời! Hiện tại không có độc giả nào giữ sách quá hạn.
                  </div>
                ) : (
                  <table className="w-full text-left">
                    <thead className="bg-white text-slate-500 text-xs uppercase font-bold border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-4">Độc giả</th>
                        <th className="px-6 py-4">Sách đang giữ</th>
                        <th className="px-6 py-4 text-center">Ngày mượn</th>
                        <th className="px-6 py-4 text-center">Trạng thái trễ</th>
                        <th className="px-6 py-4 text-right">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {overdueLoans.map(loan => {
                        // Sửa logic dò tìm
                        const bookItem = data.bookItems.find(i => i.id === loan.bookItemId);
                        const book = data.books.find(b => b.id === bookItem?.bookId);
                        const reader = data.readers.find(r => r.id === loan.readerId);

                        return (
                          <tr key={loan.id} className="hover:bg-rose-50/50 transition">
                            <td className="px-6 py-4 font-bold text-slate-800">{reader?.name}</td>
                            <td className="px-6 py-4 font-medium text-slate-600">
                              {book?.title} <span className="text-[10px] bg-slate-100 text-slate-400 px-1 py-0.5 rounded ml-1 border border-slate-200">[{bookItem?.barcode}]</span>
                            </td>
                            <td className="px-6 py-4 text-center text-sm">{new Date(loan.borrowDate).toLocaleDateString('vi-VN')}</td>
                            <td className="px-6 py-4 text-center">
                              <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-full text-xs font-bold">
                                Trễ {loan.overdueDays} ngày
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button className="text-rose-600 hover:text-white hover:bg-rose-500 px-3 py-1.5 rounded-md text-xs font-bold border border-rose-200 transition flex items-center ml-auto">
                                <BellRing size={14} className="mr-1" /> Nhắc nhở
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

          </div>
        )}

        {activeTab === 'books' && <BookManager books={data.books} bookItems={data.bookItems} refreshData={loadData} />}
        {activeTab === 'readers' && <ReaderManager readers={data.readers} refreshData={loadData} />}
        {activeTab === 'loans' && <LoanManager books={data.books} bookItems={data.bookItems} readers={data.readers} loans={data.loans} refreshData={loadData} />}
      </main>
    </div>
  );
}

export default App;