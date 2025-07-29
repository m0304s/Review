package ssafy.i13e206.interview.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ssafy.i13e206.interview.service.VideoAnalysisService;

import java.nio.file.Paths;
import java.time.LocalDateTime;

@RestController
@RequiredArgsConstructor
@Slf4j
@RequestMapping("/openvidu-webhook")
public class OpenviduWebhookController {

    private final VideoAnalysisService videoAnalysisService;
//    private final ObjectMapper objectMapper;

    @Value("${openvidu.recording.base-dir}")
    private String openviduRecordingBaseDir;

    @PostMapping("/openvidu-webhook")
    public ResponseEntity<Void> handleWebhook(@RequestBody JsonNode payload) {
        String event  = payload.path("event").asText();
        String status = payload.path("status").asText();

        log.info("Event : {}, Status : {}",event, status);

        if ("recordingStatusChanged".equals(event) && "ready".equals(status)) {
            String sessionId   = payload.path("sessionId").asText();
            String recordingId = payload.path("id").asText();

            String recordingFileName = recordingId + ".mp4";
            String recordingFilePath = Paths.get(openviduRecordingBaseDir, recordingId, recordingFileName).toAbsolutePath().toString();
            log.info("녹화 완료. 비디오 분석 요청 시작: {}", recordingFilePath);

            videoAnalysisService.requestAnalysis(recordingId, sessionId, recordingFilePath);
        }
        return ResponseEntity.ok().build();
    }

}