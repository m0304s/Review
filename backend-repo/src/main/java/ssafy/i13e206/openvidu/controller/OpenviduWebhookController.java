//package ssafy.i13e206.openvidu.controller;
//
//import com.fasterxml.jackson.databind.JsonNode;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//import ssafy.i13e206.interview.entity.AnswerAttempt;
//import ssafy.i13e206.interview.entity.enums.AttemptStatus;
//import ssafy.i13e206.interview.repository.AnswerAttemptRepository;
//
//import java.nio.file.Paths;
//import ssafy.i13e206.kafka.service.KafkaProducerService;
//
//@RestController
//@RequestMapping("/openvidu-webhook")
//@RequiredArgsConstructor
//@Slf4j
//public class OpenviduWebhookController {
//
//    private final KafkaProducerService kafkaProducerService;
//    private final AnswerAttemptRepository answerAttemptRepository;
//
//    @PostMapping
//    public ResponseEntity<Void> handleWebhook(@RequestBody JsonNode payload) {
//        String event  = payload.path("event").asText();
//        String status = payload.path("status").asText();
//
//        if ("recordingStatusChanged".equals(event) && "ready".equals(status)) {
//            String answerAttemptUuid = payload.path("sessionId").asText();
//            String recordingId = payload.path("id").asText();
//            String recordingFilePath = "/home/ubuntu/openvidu_recordings/" + recordingId + "/" + recordingId + ".mp4";
//
//            AnswerAttempt attempt = answerAttemptRepository.findById(answerAttemptUuid)
//                    .orElseThrow(() -> new RuntimeException("AnswerAttempt not found for webhook"));
//
//            attempt.setStatus(AttemptStatus.PROCESSING);
//            attempt.setVideoPath(recordingFilePath);
//            answerAttemptRepository.save(attempt);
//
//            // 카프카로 분석 요청 발행
//            kafkaProducerService.sendAnalysisRequest(answerAttemptUuid, recordingFilePath);
//        }
//        return ResponseEntity.ok().build();
//    }
//}