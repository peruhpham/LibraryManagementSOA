package com.library.librarymanagement.common;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@ControllerAdvice
public class GlobalExceptionHandler {

    // 1. Xử lý các lỗi nghiệp vụ do chúng ta chủ động ném ra (404, 409...)
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErrorMessage> handleResponseStatusException(ResponseStatusException ex, WebRequest request) {
        ErrorMessage message = new ErrorMessage(
                ex.getStatusCode().value(),
                LocalDateTime.now(),
                ex.getReason(), // Đây là dòng thông báo tiếng Việt chúng ta viết ở Service
                request.getDescription(false)
        );
        return new ResponseEntity<>(message, ex.getStatusCode());
    }

    // 2. Xử lý tất cả các lỗi hệ thống không mong muốn khác (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorMessage> globalExceptionHandler(Exception ex, WebRequest request) {
        ErrorMessage message = new ErrorMessage(
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                LocalDateTime.now(),
                "Đã có lỗi hệ thống xảy ra, vui lòng thử lại sau!",
                request.getDescription(false)
        );
        return new ResponseEntity<>(message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}