package ssafy.i13e206.gpt.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GmsDirectService {

    private final RestTemplate gmsRestTemplate;
    private final ObjectMapper objectMapper;

    @Value("${spring.ai.openai.base-url}")
    private String baseUrl;

    @Value("${spring.ai.openai.api-key}")
    private String apiKey;

    @Value("${spring.ai.openai.chat.options.model}")
    private String chatModel;

    @Value("${spring.ai.openai.embedding.options.model}")
    private String embeddingModel;

    /**
     * GMS ChatCompletion 호출
     */
    public String callGmsChat(String prompt) {
        String url = normalizeBaseUrl() + "/chat/completions";

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json; charset=UTF-8");
            headers.setBearerAuth(apiKey);

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("model", chatModel);
            body.put("messages", List.of(
                    Map.of("role", "system", "content", "You are a helpful assistant."),
                    Map.of("role", "user", "content", prompt)
            ));

            String jsonBody = objectMapper.writeValueAsString(body);
            HttpEntity<String> request = new HttpEntity<>(jsonBody, headers);

            log.info("▶ GMS Chat URL={}, model={}", url, chatModel);
            log.info("▶ 요청 바디: {}", jsonBody);
            log.info("▶ 요청 헤더: {}", headers);

            ResponseEntity<String> resp = gmsRestTemplate.exchange(url, HttpMethod.POST, request, String.class);

            log.info("◀ GMS Chat 응답 상태={}", resp.getStatusCode());
            log.info("◀ GMS Chat 응답 내용: {}", resp.getBody());

            JsonNode root = objectMapper.readTree(resp.getBody());
            JsonNode choices = root.path("choices");
            if (choices.isArray() && choices.size() > 0) {
                return choices.get(0).path("message").path("content").asText();
            }
            throw new IllegalStateException("choices가 비어있습니다.");
        } catch (Exception ex) {
            log.error("GMS Chat API 호출 실패", ex);
            throw new RuntimeException("GMS Chat API 호출 실패", ex);
        }
    }

    /**
     * GMS 임베딩 호출
     */
    public float[] callGmsEmbedding(String text) {
        String url = normalizeBaseUrl() + "/embeddings";

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json; charset=UTF-8");
            headers.setBearerAuth(apiKey);

            Map<String, Object> body = Map.of(
                    "model", embeddingModel,
                    "input", text
            );

            String jsonBody = objectMapper.writeValueAsString(body);
            HttpEntity<String> request = new HttpEntity<>(jsonBody, headers);

            log.debug("▶ GMS Embedding URL={}, text[0..50]={}...", url, text.substring(0, Math.min(50, text.length())));

            ResponseEntity<String> resp = gmsRestTemplate.exchange(url, HttpMethod.POST, request, String.class);
            log.debug("◀ GMS Embedding 응답 상태={}", resp.getStatusCode());

            JsonNode root = objectMapper.readTree(resp.getBody());
            JsonNode data  = root.path("data");
            if (data.isArray() && data.size() > 0) {
                JsonNode embed = data.get(0).path("embedding");
                float[] out = new float[embed.size()];
                for (int i = 0; i < embed.size(); i++) {
                    out[i] = (float) embed.get(i).asDouble();
                }
                return out;
            }
            throw new IllegalStateException("data가 비어있습니다.");
        } catch (Exception ex) {
            log.error("GMS Embedding API 호출 실패", ex);
            throw new RuntimeException("GMS Embedding API 호출 실패", ex);
        }
    }

    private String normalizeBaseUrl() {
        return baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
    }
}