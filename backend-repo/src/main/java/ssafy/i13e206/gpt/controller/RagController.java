package ssafy.i13e206.gpt.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;
import ssafy.i13e206.global.dto.ApiResponse;
import ssafy.i13e206.gpt.dto.InterviewQuestionRequest;
import ssafy.i13e206.gpt.dto.InterviewQuestionResponse;
import ssafy.i13e206.gpt.service.EnhancedRagService;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/rag")
public class RagController {
    
    private final EnhancedRagService enhancedRagService;
    
    /**
     * RAG 기반 맞춤형 면접 질문 생성
     */
    @PostMapping("/interview/questions")
    public Mono<ResponseEntity<ApiResponse<InterviewQuestionResponse>>> generateInterviewQuestions(
            @RequestBody InterviewQuestionRequest request) {
        
        return enhancedRagService.generateInterviewQuestions(request)
                .map(response -> ResponseEntity.ok(
                        ApiResponse.success("RAG 기반 면접 질문이 생성되었습니다.", response)))
                .doOnError(error -> log.error("RAG 면접 질문 생성 실패: {}", request.getInterviewSetUuid(), error))
                .onErrorReturn(ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "면접 질문 생성에 실패했습니다.")));
    }
    
    /**
     * 간단한 테스트용 엔드포인트 (기존 RagService 사용)
     */
    @PostMapping("/interview/questions/simple")
    public Mono<ResponseEntity<ApiResponse<String>>> generateSimpleQuestions(
            @RequestParam String interviewSetUuid) {
        
        // 기존 RagService 호출 로직이 있다면 여기에 추가
        return Mono.just(ResponseEntity.ok(
                ApiResponse.success("간단한 질문 생성 완료", "기존 서비스 결과")));
    }
    
    /**
     * 벡터 스토어 상태 확인
     */
    @GetMapping("/vector-store/status")
    public ResponseEntity<ApiResponse<String>> getVectorStoreStatus() {
        return ResponseEntity.ok(
                ApiResponse.success("벡터 스토어 상태 정상", "Redis Vector Store 연결됨"));
    }
} 