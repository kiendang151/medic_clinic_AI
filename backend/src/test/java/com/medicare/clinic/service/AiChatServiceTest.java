package com.medicare.clinic.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.medicare.clinic.dto.request.AiChatRequest;
import com.medicare.clinic.dto.response.LoginResponse;
import com.medicare.clinic.repository.BacSiRepository;
import com.medicare.clinic.repository.ThuocRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@ExtendWith(MockitoExtension.class)
class AiChatServiceTest {

    @Mock
    private BacSiRepository bacSiRepository;

    @Mock
    private ThuocRepository thuocRepository;

    @Test
    void askShouldReturnServiceUnavailableWhenApiKeyMissing() {
        AiChatService service = new AiChatService(bacSiRepository, thuocRepository, new ObjectMapper());
        ReflectionTestUtils.setField(service, "apiKey", "");
        ReflectionTestUtils.setField(service, "model", "gemini-3.5-flash-lite");
        ReflectionTestUtils.setField(service, "baseUrl", "https://generativelanguage.googleapis.com/v1beta");

        LoginResponse doctor = new LoginResponse("TK1", "bs_an", "BS. An", "BAC_SI", "NV01", null);
        AiChatRequest req = new AiChatRequest("Kiểm tra tương tác thuốc", Collections.emptyList());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () -> service.ask(doctor, req));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, ex.getStatusCode());
    }

    @Test
    void buildSystemPromptShouldEnforceMedicalDomainScope() {
        AiChatService service = new AiChatService(bacSiRepository, thuocRepository, new ObjectMapper());
        LoginResponse doctor = new LoginResponse("TK1", "bs_an", "BS. An", "BAC_SI", "NV01", null);

        String prompt = service.buildSystemPrompt(doctor, "=== DỮ LIỆU PHÒNG KHÁM ===");

        assertTrue(prompt.contains("QUY TẮC PHẠM VI BẮT BUỘC"));
        assertTrue(prompt.contains("TUYỆT ĐỐI TỪ CHỐI mọi câu hỏi ngoài lĩnh vực y tế"));
    }
}
