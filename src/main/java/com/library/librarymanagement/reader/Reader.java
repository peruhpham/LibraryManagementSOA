package com.library.librarymanagement.reader;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "readers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Reader {

    @Id
    private String id;

    private String name;

    private String email;

    private String phone;

    // Trạng thái độc giả: "ACTIVE" (Đang hoạt động) hoặc "INACTIVE" (Bị khóa)
    private String status;
}