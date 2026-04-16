package com.library.librarymanagement.book;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookServiceImpl implements BookService {

    private final BookRepository bookRepository;
    private final BookItemRepository bookItemRepository; // ĐÃ FIX: Inject Repository

    // ================= 1. QUẢN LÝ ĐẦU SÁCH =================

    @Override
    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    @Override
    public Book getBookById(String id) {
        return bookRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy đầu sách với ID: " + id));
    }

    @Override
    public Book addBookWithItems(BookRequest request) {
        // Bước 1: Lưu thông tin Đầu sách
        Book book = Book.builder()
                .title(request.getTitle())
                .author(request.getAuthor())
                .publishedYear(request.getPublishedYear())
                .build();
        Book savedBook = bookRepository.save(book);

        // Bước 2: Tự động sinh mã vạch cho các bản sao vật lý
        for (int i = 0; i < request.getQuantity(); i++) {
            String generatedBarcode = "LIB-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            BookItem item = BookItem.builder()
                    .bookId(savedBook.getId())
                    .barcode(generatedBarcode)
                    .status("AVAILABLE")
                    .build();
            bookItemRepository.save(item);
        }
        return savedBook;
    }

    @Override
    public void deleteBook(String id) {
        // RÀNG BUỘC: Nếu có bản sao đang mượn, tuyệt đối không được xóa
        boolean isBeingBorrowed = bookItemRepository.existsByBookIdAndStatus(id, "BORROWED");
        if (isBeingBorrowed) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Vi phạm ràng buộc: Không thể xóa đầu sách khi còn bản sao đang lưu thông.");
        }

        // ĐẢM BẢO TOÀN VẸN DỮ LIỆU: Khi xóa đầu sách, phải xóa sạch các bản sao của nó
        List<BookItem> items = bookItemRepository.findByBookId(id);
        if (!items.isEmpty()) {
            bookItemRepository.deleteAll(items);
        }
        bookRepository.deleteById(id);
    }

    // ================= 2. QUẢN LÝ BẢN SAO =================

    @Override
    public List<BookItem> getAllBookItems() {
        return bookItemRepository.findAll();
    }

    @Override
    public List<BookItem> getBookItemsByBookId(String bookId) {
        return bookItemRepository.findByBookId(bookId);
    }

    @Override
    public BookItem getBookItemById(String itemId) {
        return bookItemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy mã vạch sách này"));
    }

    @Override
    public void updateBookItemStatus(String itemId, String status) {
        BookItem item = getBookItemById(itemId);
        item.setStatus(status);
        bookItemRepository.save(item);
    }

    @Override
    public boolean isBookItemAvailable(String itemId) {
        BookItem item = getBookItemById(itemId);
        return "AVAILABLE".equals(item.getStatus());
    }

    @Override
    public Book updateBook(String id, BookRequest request) {
        // RÀNG BUỘC: Nếu có bất kỳ bản sao nào đang bị mượn, không cho sửa thông tin đầu sách
        boolean isBeingBorrowed = bookItemRepository.existsByBookIdAndStatus(id, "BORROWED");
        if (isBeingBorrowed) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Không thể sửa thông tin: Hiện có bản sao của đầu sách này đang được mượn.");
        }

        Book book = getBookById(id);
        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setPublishedYear(request.getPublishedYear());
        // Lưu ý: Sửa thông tin đầu sách thì KHÔNG làm thay đổi số lượng bản sao (Items)
        return bookRepository.save(book);
    }
}