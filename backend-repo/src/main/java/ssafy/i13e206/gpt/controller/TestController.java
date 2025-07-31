package ssafy.i13e206.gpt.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ssafy.i13e206.gpt.service.GmsDirectService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ssafy.i13e206.global.dto.ApiResponse;

import java.util.Map;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/test")
public class TestController {
    
    private final GmsDirectService gmsDirectService;
    
    /**
     * GMS API 연결 테스트
     */
    @GetMapping("/gms")
    public ResponseEntity<ApiResponse<String>> testGmsConnection(@RequestParam(defaultValue = "안녕하세요") String message) {
        try {
            log.info("GMS API 테스트 시작: {}", message);
            
            String response = gmsDirectService.callGmsChat(message);
            
            log.info("GMS API 응답 성공: {}", response.length() > 100 ? response.substring(0, 100) + "..." : response);
            
            return ResponseEntity.ok(
                    ApiResponse.success("GMS API 연결 성공", response));
            
        } catch (Exception e) {
            log.error("GMS API 연결 실패: {}", e.getMessage(), e);
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "GMS API 연결 실패: " + e.getMessage()));
        }
    }
    
    /**
     * 간단한 헬스체크
     */
    @GetMapping("/health")
    public ResponseEntity<ApiResponse<String>> healthCheck() {
        return ResponseEntity.ok(
                ApiResponse.success("서버 정상 동작", "OK"));
    }
    
    /**
     * GMS API 직접 curl 테스트 (임베딩)
     */
    @PostMapping("/gms/embedding")
    public ResponseEntity<ApiResponse<String>> testGmsEmbedding(@RequestBody Map<String, String> request) {
        try {
            String text = request.getOrDefault("text", "추천 시스템에 사용할 사용자 리뷰 데이터를 임베딩해줘.");
            
            log.info("GMS 임베딩 테스트 시작: {}", text);
            
            float[] embedding = gmsDirectService.callGmsEmbedding(text);
            
            return ResponseEntity.ok(
                    ApiResponse.success("GMS 임베딩 API 성공", 
                            String.format("임베딩 차원: %d, 첫 5개 값: [%.4f, %.4f, %.4f, %.4f, %.4f]", 
                                    embedding.length, embedding[0], embedding[1], embedding[2], embedding[3], embedding[4])));
            
        } catch (Exception e) {
            log.error("GMS 임베딩 API 테스트 실패: {}", e.getMessage(), e);
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "GMS 임베딩 API 실패: " + e.getMessage()));
        }
    }
} 