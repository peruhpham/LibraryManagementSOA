package com.library.librarymanagement.loan;

import lombok.Data;

@Data
public class LoanRequest {
    private String readerId;
    private String bookItemId;
    private Integer durationDays; //Để nhận số ngày mượn từ Frontend
}