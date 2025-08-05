package ssafy.i13e206.openvidu.controller;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;
import ssafy.i13e206.interview.entity.enums.AttemptStatus;
import ssafy.i13e206.interview.repository.AnswerAttemptRepository;
import ssafy.i13e206.interview.repository.PTAnswerAttemptRepository;
import ssafy.i13e206.kafka.service.KafkaProducerService;

import java.util.Optional;

@RestController
@RequestMapping("/openvidu-webhook")
@RequiredArgsConstructor
@Slf4j
public class OpenviduWebhookController {

    private final KafkaProducerService kafkaProducerService;
    private final AnswerAttemptRepository answerAttemptRepository;
    private final PTAnswerAttemptRepository ptAnswerAttemptRepository; // PT 리포지토리 의존성 추가
    private final String OPENVIDU_RECORDING_BASE_URL = "https://i13e206.p.ssafy.io/recordings/";

    @PostMapping
    @Transactional
    public ResponseEntity<Void> handleWebhook(@RequestBody JsonNode payload) {
        String event = payload.path("event").asText();

        if ("recordingStatusChanged".equals(event) && "ready".equals(payload.path("status").asText())) {
            String sessionId = payload.path("sessionId").asText();
            String videoUrl = OPENVIDU_RECORDING_BASE_URL + sessionId + "/" + sessionId + ".mp4";
            String recordingFilePath = "/home/ubuntu/openvidu_recordings/" + sessionId + "/" + sessionId + ".mp4";
            Optional<AnswerAttempt> answerAttemptOptional = answerAttemptRepository
                    .findTopById_AnswerAttemptUuidOrderById_AttemptNumberDesc(sessionId);

            if (answerAttemptOptional.isPresent()) {
                // --- 일반/직무 면접 처리 ---
                AnswerAttempt attempt = answerAttemptOptional.get();
                attempt.setStatus(AttemptStatus.PROCESSING); // 상태를 '분석 중'으로 변경
                attempt.setVideoPath(videoUrl);              // 영상 URL 저장
                answerAttemptRepository.save(attempt);

                log.info("일반 면접 영상 분석 요청 발행: {}", sessionId);
                kafkaProducerService.sendAnalysisRequest(sessionId, recordingFilePath);

            } else {
                Optional<PTAnswerAttempt> ptAnswerAttemptOptional = ptAnswerAttemptRepository
                        .findTopById_PtAnswerAttemptUuidOrderById_AttemptNumberDesc(sessionId);

                if (ptAnswerAttemptOptional.isPresent()) {
                    // --- PT 면접 처리 ---
                    PTAnswerAttempt ptAttempt = ptAnswerAttemptOptional.get();
                    ptAttempt.setStatus(AttemptStatus.PROCESSING); // 상태를 '분석 중'으로 변경
                    ptAttempt.setVideoPath(videoUrl);              // 영상 URL 저장
                    ptAnswerAttemptRepository.save(ptAttempt);

                    log.info("PT 면접 영상 분석 요청 발행: {}", sessionId);
                    kafkaProducerService.sendAnalysisRequest(sessionId, recordingFilePath);
                } else {
                    log.error("웹훅 수신 오류: 해당하는 면접 시도를 찾을 수 없습니다. SessionId: {}", sessionId);
                }
            }
        }
        return ResponseEntity.ok().build();
    }
}
