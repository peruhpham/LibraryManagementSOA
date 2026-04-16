import React, { useState, useMemo } from 'react';
import { Plus, X, ChevronDown, ChevronUp, Barcode, Search, Filter, BookX, Edit, Trash2 } from 'lucide-react';
import { addBook, updateBook, deleteBook } from '../../api/libraryApi';

const BookManager = ({ books, bookItems, refreshData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedBookId, setExpandedBookId] = useState(null);
  const [searchTerm, setSearchTerm] = useState(''); 
  
  // State mới để nhận biết đang Thêm hay Sửa
  const [editingId, setEditingId] = useState(null); 
  const [formData, setFormData] = useState({ title: '', author: '', publishedYear: '', quantity: 1 });

  // --- LOGIC XỬ LÝ ---
  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({ title: '', author: '', publishedYear: '', quantity: 1 });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (book, e) => {
    e.stopPropagation(); // Ngăn không cho sự kiện click lan ra ngoài làm mở Accordion
    setEditingId(book.id);
    setFormData({ title: book.title, author: book.author, publishedYear: book.publishedYear, quantity: 1 });
    setIsModalOpen(true);
  };

  const handleDeleteBook = async (id, e) => {
    e.stopPropagation();
    if (window.confirm("CẢNH BÁO: Xóa đầu sách này sẽ xóa TOÀN BỘ các bản sao vật lý của nó. Bạn có chắc chắn?")) {
      try {
        await deleteBook(id);
        alert("Xóa thành công!");
        refreshData();
      } catch (err) { alert("Lỗi khi xóa sách!"); }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        // Gọi API Cập nhật (Lưu ý: Không gửi quantity khi update)
        await updateBook(editingId, formData);
        alert("Cập nhật thông tin thành công!");
      } else {
        // Gọi API Thêm mới
        await addBook(formData);
        alert("Nhập kho thành công!");
      }
      refreshData();
      setIsModalOpen(false);
    } catch (err) { 
        // HIỂN THỊ LỖI NGHIỆP VỤ TỪ BACKEND
        alert(err.response?.data?.message || "Lỗi hệ thống");
    }
  };

  const toggleExpand = (id) => {
    setExpandedBookId(expandedBookId === id ? null : id);
  };

  const filteredBooks = useMemo(() => {
    return books.filter(book => {
      const title = book.title || '';
      const author = book.author || '';
      return title.toLowerCase().includes(searchTerm.toLowerCase()) ||
             author.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [books, searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER VÀ TOOLBAR */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex-1 w-full flex items-center space-x-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm sách hoặc tác giả..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm font-medium text-slate-700"
            />
          </div>
        </div>

        <button 
          onClick={handleOpenAddModal} 
          className="w-full md:w-auto bg-indigo-600 text-white px-6 py-2.5 rounded-xl flex items-center justify-center text-sm font-bold shadow-md hover:bg-indigo-700 transition-all active:scale-95"
        >
          <Plus size={18} className="mr-2" /> Nhập Đầu Sách Mới
        </button>
      </div>

      {/* DANH SÁCH DỮ LIỆU */}
      <div className="space-y-4">
        {filteredBooks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 flex flex-col items-center justify-center text-slate-400">
            <BookX size={40} className="text-slate-300 mb-4" />
            <h3 className="text-lg font-bold text-slate-600 mb-1">Chưa có dữ liệu sách</h3>
          </div>
        ) : (
          filteredBooks.map(book => {
            const itemsOfBook = bookItems.filter(item => item.bookId === book.id);
            const availableCount = itemsOfBook.filter(i => i.status === 'AVAILABLE').length;
            const isExpanded = expandedBookId === book.id;

            return (
              <div key={book.id} className={`bg-white border rounded-xl overflow-hidden transition-all duration-300 ${isExpanded ? 'border-indigo-300 shadow-md ring-1 ring-indigo-500/20' : 'border-slate-200 shadow-sm hover:border-indigo-300 hover:shadow-md'}`}>
                
                {/* DÒNG TÓM TẮT ĐẦU SÁCH */}
                <div 
                  className="p-5 flex justify-between items-center cursor-pointer select-none group"
                  onClick={() => toggleExpand(book.id)}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-16 bg-indigo-50 rounded border border-indigo-100 flex items-center justify-center">
                      <span className="text-indigo-300 font-serif font-bold text-xl">{book.title.charAt(0)}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-lg leading-tight group-hover:text-indigo-600 transition-colors">{book.title}</h3>
                      <p className="text-sm text-slate-500 mt-1 font-medium">{book.author} <span className="mx-2 text-slate-300">•</span> Năm XB: {book.publishedYear}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 sm:space-x-8">
                    {/* Các nút Thao tác (Chỉ hiện rõ khi Hover vào dòng sách) */}
                    <div className="hidden sm:flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => handleOpenEditModal(book, e)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Sửa thông tin">
                        <Edit size={18} />
                      </button>
                      <button onClick={(e) => handleDeleteBook(book.id, e)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Xóa sách">
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className="text-right hidden sm:block border-l border-slate-200 pl-6">
                      <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-1">Tồn kho / Tổng</p>
                      <p className="font-bold text-indigo-600 text-lg">
                        {availableCount} <span className="text-slate-300 font-medium text-base">/ {itemsOfBook.length}</span>
                      </p>
                    </div>
                    <div className={`p-2 rounded-full transition-colors ${isExpanded ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:bg-slate-100'}`}>
                      {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                  </div>
                </div>

                {/* DANH SÁCH BẢN SAO VẬT LÝ */}
                {isExpanded && (
                  <div className="p-6 bg-slate-50/50 border-t border-slate-100 shadow-inner">
                    <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center">
                      <Barcode size={14} className="mr-2 text-slate-400" /> Quản lý Bản sao vật lý (Item-level Tracking)
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {itemsOfBook.length === 0 && <p className="text-sm text-slate-400 italic">Chưa có bản sao nào được nhập.</p>}
                      {itemsOfBook.map(item => {
                        const isAvail = item.status === 'AVAILABLE';
                        return (
                          <div key={item.id} className="bg-white p-3 rounded-lg border border-slate-200 flex justify-between items-center shadow-sm hover:border-indigo-200 transition-colors">
                            <span className="font-mono text-xs font-bold text-slate-700">{item.barcode}</span>
                            <span className={`px-2 py-1 text-[10px] rounded-md font-bold uppercase ${
                              isAvail ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'
                            }`}>
                              {isAvail ? 'Kho' : 'Đang mượn'}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* MODAL THÊM/SỬA SÁCH */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? 'Chỉnh sửa Đầu Sách' : 'Nhập Đầu Sách Mới'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Tên cuốn sách <span className="text-rose-500">*</span></label>
                  <input required autoFocus placeholder="VD: Clean Code" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Tác giả <span className="text-rose-500">*</span></label>
                  <input required placeholder="VD: Robert C. Martin" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} />
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Năm xuất bản <span className="text-rose-500">*</span></label>
                    <input required type="number" placeholder="VD: 2008" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium text-slate-700" value={formData.publishedYear} onChange={e => setFormData({...formData, publishedYear: e.target.value})} />
                  </div>
                  
                  {/* CHỈ HIỂN THỊ TRƯỜNG "SỐ LƯỢNG" KHI THÊM MỚI */}
                  {!editingId && (
                    <div>
                      <label className="block text-sm font-bold text-indigo-700 mb-1.5">Số bản sao nhập kho <span className="text-rose-500">*</span></label>
                      <input required type="number" min="1" placeholder="Số lượng" className="w-full p-2.5 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} />
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                  Hủy bỏ
                </button>
                <button type="submit" className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-xl shadow-md hover:bg-indigo-700 transition-all active:scale-95">
                  {editingId ? 'Lưu cập nhật' : 'Lưu vào kho'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookManager;