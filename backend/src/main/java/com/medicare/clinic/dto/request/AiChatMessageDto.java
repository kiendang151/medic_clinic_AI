package com.medicare.clinic.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiChatMessageDto {

    @NotBlank(message = "Vai trò tin nhắn không được để trống.")
    private String role;

    @NotBlank(message = "Nội dung tin nhắn không được để trống.")
    @Size(max = 4000, message = "Nội dung tin nhắn trong lịch sử không được vượt quá 4000 ký tự.")
    private String content;
}
