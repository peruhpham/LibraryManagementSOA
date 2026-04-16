import React, { useState, useMemo } from 'react';
import { Plus, Search, Filter, Mail, Phone, Edit, Trash2, X, UserX } from 'lucide-react';
import { addReader, updateReader, deleteReader } from '../../api/libraryApi';

const ReaderManager = ({ readers, refreshData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });

  // --- LOGIC XỬ LÝ ---
  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({ name: '', email: '', phone: '' });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (reader) => {
    setEditingId(reader.id);
    setFormData({ name: reader.name, email: reader.email, phone: reader.phone || '' });
    setIsModalOpen(true);
  };

  const handleDeleteReader = async (id) => {
    if (window.confirm("CẢNH BÁO: Xóa độc giả này? Hãy đảm bảo họ đã trả hết sách!")) {
      try {
        await deleteReader(id);
        alert("Đã xóa độc giả thành công.");
        refreshData();
      } catch (err) { 
        // Nếu lỗi 400 (Bad Request) do mượn sách, alert sẽ hiện "Không thể xóa: Độc giả hiện đang mượn sách..."
        alert(err.response?.data?.message || "Lỗi khi thực hiện xóa.");
    }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateReader(editingId, formData);
        alert("Cập nhật thành công!");
      } else {
        await addReader(formData);
        alert("Thêm độc giả mới thành công!");
      }
      refreshData();
      setIsModalOpen(false);
    } catch (err) { alert("Có lỗi xảy ra!"); }
  };

  // Tìm kiếm Frontend
  const filteredReaders = useMemo(() => {
    return readers.filter(r => 
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.email && r.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [readers, searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* HEADER VÀ TOOLBAR */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex-1 w-full flex items-center space-x-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm theo tên hoặc email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-sm font-medium text-slate-700"
            />
          </div>
          <button className="p-2.5 text-slate-500 border border-slate-200 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
            <Filter size={18} />
          </button>
        </div>

        <button 
          onClick={handleOpenAddModal} 
          className="w-full md:w-auto bg-emerald-600 text-white px-6 py-2.5 rounded-xl flex items-center justify-center text-sm font-bold shadow-md hover:bg-emerald-700 transition-all active:scale-95"
        >
          <Plus size={18} className="mr-2" /> Thêm Độc Giả
        </button>
      </div>

      {/* LƯỚI HIỂN THỊ ĐỘC GIẢ */}
      {filteredReaders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 flex flex-col items-center justify-center text-slate-400">
          <UserX size={40} className="text-slate-300 mb-4" />
          <h3 className="text-lg font-bold text-slate-600 mb-1">Không tìm thấy độc giả</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReaders.map(reader => (
            <div key={reader.id} className="group bg-white border border-slate-200 p-5 rounded-2xl flex flex-col hover:border-emerald-300 hover:shadow-lg transition-all duration-300 relative">
              
              {/* Nút thao tác ẩn (Chỉ hiện khi hover) */}
              <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleOpenEditModal(reader)} className="p-1.5 text-slate-400 hover:text-emerald-600 bg-white hover:bg-emerald-50 border border-slate-100 rounded-md shadow-sm transition-colors">
                  <Edit size={16} />
                </button>
                <button onClick={() => handleDeleteReader(reader.id)} className="p-1.5 text-slate-400 hover:text-rose-600 bg-white hover:bg-rose-50 border border-slate-100 rounded-md shadow-sm transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="flex items-center space-x-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-slate-100 overflow-hidden border-2 border-emerald-50">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${reader.name}`} alt="avatar" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-lg leading-tight group-hover:text-emerald-700 transition-colors">{reader.name}</h3>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-bold uppercase rounded-md tracking-wider">
                    Thành viên
                  </span>
                </div>
              </div>

              <div className="space-y-2 mt-auto pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-500 font-medium flex items-center">
                   <Mail size={14} className="mr-3 text-slate-400"/> {reader.email || 'Chưa cập nhật email'}
                </p>
                <p className="text-sm text-slate-500 font-medium flex items-center">
                   <Phone size={14} className="mr-3 text-slate-400"/> {reader.phone || 'Chưa cập nhật SĐT'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL THÊM/SỬA ĐỘC GIẢ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? 'Chỉnh sửa Hồ sơ' : 'Thêm Độc Giả Mới'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Họ và Tên <span className="text-rose-500">*</span></label>
                  <input required autoFocus placeholder="VD: Nguyễn Văn A" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium text-slate-700" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Email liên hệ <span className="text-rose-500">*</span></label>
                  <input required type="email" placeholder="VD: email@example.com" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium text-slate-700" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Số điện thoại</label>
                  <input type="tel" placeholder="VD: 0987654321" className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium text-slate-700" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-100 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                  Hủy bỏ
                </button>
                <button type="submit" className="px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 rounded-xl shadow-md hover:bg-emerald-700 transition-all active:scale-95">
                  {editingId ? 'Lưu thay đổi' : 'Thêm độc giả'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReaderManager;