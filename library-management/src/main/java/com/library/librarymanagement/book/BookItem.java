package com.library.librarymanagement.book;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "book_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookItem {
    @Id
    private String id;
    private String bookId; // Liên kết tới bảng Book
    private String barcode; // Mã vạch dán trên sách (VD: LIB-2026-001)
    private String status; // AVAILABLE, BORROWED, LOST, DAMAGED
}