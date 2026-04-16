package com.library.librarymanagement.loan;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "loans")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Loan {
    @Id
    private String id;

    private String readerId;
    private String bookItemId;

    private LocalDateTime borrowDate;

    // THÊM TRƯỜNG NÀY ĐỂ LOMBOK SINH RA HÀM dueDate() TRONG BUILDER
    private LocalDateTime dueDate;

    private LocalDateTime returnDate;
    private String status; // BORROWED, RETURNED
}