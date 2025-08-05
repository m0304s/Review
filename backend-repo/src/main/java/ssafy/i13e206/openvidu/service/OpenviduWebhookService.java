package ssafy.i13e206.openvidu.service;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ssafy.i13e206.interview.entity.AnswerAttempt;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;
import ssafy.i13e206.interview.entity.enums.AttemptStatus;
import ssafy.i13e206.interview.repository.AnswerAttemptRepository;
import ssafy.i13e206.interview.repository.PTAnswerAttemptRepository;
import ssafy.i13e206.kafka.service.KafkaProducerService;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class OpenviduWebhookService {

    private final AnswerAttemptRepository answerAttemptRepository;
    private final PTAnswerAttemptRepository ptAnswerAttemptRepository;
    private final KafkaProducerService kafkaProducerService;
    private static final String OPENVIDU_RECORDING_BASE_URL = "https://i13e206.p.ssafy.io:8442/recordings/";
    private static final String RECORDING_FILE_BASE_PATH = "/home/ubuntu/openvidu_recordings/";

    @Transactional
    public void processRecordingReadyEvent(JsonNode payload) {
        String event = payload.path("event").asText();

        if (!"recordingStatusChanged".equals(event) || !"ready".equals(payload.path("status").asText())) {
            return;
        }

        String sessionId = payload.path("sessionId").asText();
        log.info("payLoad : {}",payload.toString());
        String recordingID = payload.path("recordingID").asText();
        log.info("recordingID : {}",recordingID);
        Optional<AnswerAttempt> answerAttemptOptional = answerAttemptRepository
                .findTopById_AnswerAttemptUuidOrderById_AttemptNumberDesc(sessionId);

        if (answerAttemptOptional.isPresent()) {
            // --- 일반/직무 면접 처리 ---
            AnswerAttempt attempt = answerAttemptOptional.get();
            int attemptNumber = attempt.getId().getAttemptNumber();
            String recordingFolderName = (attemptNumber == 1) ? sessionId : sessionId + "~" + (attemptNumber - 1);

            String videoUrl = OPENVIDU_RECORDING_BASE_URL + recordingFolderName + "/" + recordingFolderName + ".mp4";
            String recordingFilePath = RECORDING_FILE_BASE_PATH + recordingFolderName + "/" + recordingFolderName + ".mp4";

            updateAttemptAndSendKafka(attempt, videoUrl, recordingFilePath, sessionId);
        } else {
            ptAnswerAttemptRepository.findTopById_PtAnswerAttemptUuidOrderById_AttemptNumberDesc(sessionId)
                    .ifPresentOrElse(
                            ptAttempt -> {
                                int attemptNumber = ptAttempt.getId().getAttemptNumber();
                                String recordingFolderName = (attemptNumber == 1) ? sessionId : sessionId + "~" + (attemptNumber - 1);

                                String videoUrl = OPENVIDU_RECORDING_BASE_URL + recordingFolderName + "/" + recordingFolderName + ".mp4";
                                String recordingFilePath = RECORDING_FILE_BASE_PATH + recordingFolderName + "/" + recordingFolderName + ".mp4";

                                updateAttemptAndSendKafka(ptAttempt, videoUrl, recordingFilePath, sessionId);
                            },
                            () -> log.error("웹훅 수신 오류: 해당하는 면접 시도를 찾을 수 없습니다. SessionId: {}", sessionId)
                    );
        }
    }

    /**
     * 일반/직무 면접 답변의 상태를 업데이트하고 Kafka 메시지를 전송
     */
    private void updateAttemptAndSendKafka(AnswerAttempt attempt, String videoUrl, String filePath, String sessionId) {
        attempt.setStatus(AttemptStatus.PROCESSING);
        attempt.setVideoPath(videoUrl);
        log.info("일반 면접 영상 분석 요청 발행: {}", sessionId);
        kafkaProducerService.sendAnalysisRequest(sessionId, filePath);
    }

    /**
     * PT 면접 답변의 상태를 업데이트하고 Kafka 메시지를 전송
     */
    private void updateAttemptAndSendKafka(PTAnswerAttempt ptAttempt, String videoUrl, String filePath, String sessionId) {
        ptAttempt.setStatus(AttemptStatus.PROCESSING);
        ptAttempt.setVideoPath(videoUrl);
        log.info("PT 면접 영상 분석 요청 발행: {}", sessionId);
        kafkaProducerService.sendAnalysisRequest(sessionId, filePath);
    }
}
