package com.medicare.clinic.controller;

import com.medicare.clinic.dto.request.AiChatRequest;
import com.medicare.clinic.dto.response.AiChatResponse;
import com.medicare.clinic.dto.response.LoginResponse;
import com.medicare.clinic.service.AiChatService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;

@RestController
@RequestMapping("/api/ai-chat")
@RequiredArgsConstructor
public class AiChatController {

    private static final Set<String> ALLOWED_ROLES = Set.of("BAC_SI", "DIEU_DUONG");

    private final AiChatService aiChatService;

    @PostMapping("/ask")
    public ResponseEntity<AiChatResponse> ask(
            @Valid @RequestBody AiChatRequest request,
            HttpServletRequest httpRequest
    ) {
        LoginResponse user = requireClinicalStaff(httpRequest);
        return ResponseEntity.ok(aiChatService.ask(user, request));
    }

    private LoginResponse requireClinicalStaff(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || !(session.getAttribute("AUTH_USER") instanceof LoginResponse user)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vui lòng đăng nhập.");
        }
        if (!ALLOWED_ROLES.contains(user.getVaiTro())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Trợ lý AI y khoa chỉ dành cho bác sĩ và điều dưỡng."
            );
        }
        return user;
    }
}
