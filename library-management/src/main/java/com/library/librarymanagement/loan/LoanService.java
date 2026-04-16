package com.library.librarymanagement.loan;

import java.util.List;

public interface LoanService {
    // Thêm tham số Integer durationDays
    Loan createLoan(String readerId, String bookItemId, Integer durationDays);
    Loan returnBook(String loanId);
    List<Loan> getAllLoans();
}