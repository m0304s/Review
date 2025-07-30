//package ssafy.i13e206.kafka.service;
//
//import com.fasterxml.jackson.databind.ObjectMapper;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.kafka.annotation.KafkaListener;
//import org.springframework.stereotype.Service;
//import ssafy.i13e206.interview.service.InterviewContinuationService;
//import ssafy.i13e206.kafka.dto.AnalysisResult;
//
//@Service
//@RequiredArgsConstructor
//@Slf4j
//public class KafkaConsumerService {
//
//    private final ObjectMapper objectMapper;
//    private final InterviewContinuationService interviewContinuationService;
//
//    @KafkaListener(topics = "analysis-result-topic", groupId = "interview-group")
//    public void consumeAnalysisResult(String message) {
//        try {
//            log.info("KAFKA >> 분석 결과 수신: {}", message);
//            AnalysisResult result = objectMapper.readValue(message, AnalysisResult.class);
//
//            // 결과 처리 및 다음 단계 진행 로직을 별도 서비스로 분리하여 호출
//            interviewContinuationService.processAnalysisAndContinue(result);
//
//        } catch (Exception e) {
//            log.error("Failed to process message from Kafka", e);
//        }
//    }
//}