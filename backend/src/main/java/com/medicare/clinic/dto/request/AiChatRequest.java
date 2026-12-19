package com.medicare.clinic.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiChatRequest {

    @NotBlank(message = "Vui lòng nhập nội dung câu hỏi.")
    @Size(max = 2000, message = "Câu hỏi không được vượt quá 2000 ký tự.")
    private String message;

    @Valid
    @Size(max = 20, message = "Lịch sử hội thoại tối đa 20 tin nhắn gần nhất.")
    private List<AiChatMessageDto> history = new ArrayList<>();
}
