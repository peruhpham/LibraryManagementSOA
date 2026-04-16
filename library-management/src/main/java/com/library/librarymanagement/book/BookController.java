package com.library.librarymanagement.book;

import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/books")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class BookController {

    // CHUẨN SOA: Tuyệt đối không Inject Repository ở đây nữa, chỉ gọi BookService
    private final BookService bookService;

    // 1. Lấy danh sách đầu sách
    @GetMapping
    public List<Book> getAllBooks() {
        return bookService.getAllBooks();
    }

    // 2. Lấy danh sách bản sao (BookItem)
    @GetMapping("/items")
    public List<BookItem> getAllBookItems() {
        return bookService.getAllBookItems();
    }

    // 3. Thêm sách mới KÈM tự động sinh bản sao
    @PostMapping
    public ResponseEntity<Book> addBookWithItems(@RequestBody BookRequest request) {
        // Controller giờ cực kỳ "sạch", chỉ truyền DTO xuống cho Service lo liệu
        Book savedBook = bookService.addBookWithItems(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedBook);
    }

    // 4. Xóa đầu sách (và các bản sao của nó)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(@PathVariable String id) {
        bookService.deleteBook(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Book> updateBook(@PathVariable String id, @RequestBody BookRequest request) {
        return ResponseEntity.ok(bookService.updateBook(id, request));
    }
}

// Class DTO nhận dữ liệu từ React
@Data
class BookRequest {
    private String title;
    private String author;
    private int publishedYear;
    private int quantity; // Số lượng bản sao cần nhập kho
}