package com.library.librarymanagement.book;

import java.util.List;

public interface BookService {
    // --- 1. QUẢN LÝ ĐẦU SÁCH (BOOK) ---
    List<Book> getAllBooks();
    Book getBookById(String id);
    Book addBookWithItems(BookRequest request); // Gộp chung logic tạo sách và sinh bản sao
    void deleteBook(String id);

    // --- 2. QUẢN LÝ BẢN SAO VẬT LÝ (BOOK ITEM) ---
    List<BookItem> getAllBookItems();
    List<BookItem> getBookItemsByBookId(String bookId);
    BookItem getBookItemById(String itemId);
    void updateBookItemStatus(String itemId, String status);

    // Đổi tên hàm cho chuẩn nghiệp vụ: Kiểm tra "Bản sao" có sẵn không
    boolean isBookItemAvailable(String itemId);

    Book updateBook(String id, BookRequest request);
}