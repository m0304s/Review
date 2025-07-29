package ssafy.i13e206.interview.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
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
@RequestMapping("/openvidu-webhook")
public class OpenviduWebhookController {

    private final VideoAnalysisService videoAnalysisService;
    private final ObjectMapper objectMapper;

    @Value("${openvidu.recording.base-dir}")
    private String openviduRecordingBaseDir;

    @PostMapping
    public ResponseEntity<Void> handleWebhook(@RequestBody JsonNode payload) {
        System.out.println(String.format("[%s] OpenVidu Webhook Received: %s", LocalDateTime.now(), payload.toString()));

        try {
            String event = payload.get("event").asText();
            System.out.println(String.format("OpenVidu Event: %s", event));

            if ("recordingStatusChanged".equals(event)) {
                JsonNode data = payload.get("data");
                String status = data.get("status").asText();
                String recordingId = data.get("id").asText();
                String sessionid = data.get("sessionId").asText();
                String name = data.has("name") ? data.get("name").asText() : "N/A";

                System.out.println(String.format("Recording '%s' (Session: %s, Name: %s) status changed to: %s",
                        recordingId, sessionid, name, status));

                if ("stopped".equals(status) || "ready".equals(status)) {
                    String recordingFileName = recordingId + ".mp4";
                    String recordingFilePath = Paths.get(openviduRecordingBaseDir, recordingId, recordingFileName).toAbsolutePath().toString();

                    System.out.println(String.format("Recording completed. Requesting video analysis for: %s", recordingFilePath));
//                    // 비디오 분석 서비스를 비동기적으로 호출합니다.
//                    videoAnalysisService.requestAnalysis(recordingId, sessionid, recordingFilePath);

                } else if ("failed".equals(status)) {
                    System.err.println(String.format("Recording '%s' failed. Reason: %s",
                            recordingId, data.has("reason") ? data.get("reason").asText() : "Unknown"));
                }
            }

        } catch (Exception e) {
            System.err.println(String.format("Error processing OpenVidu webhook: %s", e.getMessage()));
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }

        return new ResponseEntity<>(HttpStatus.OK);
    }
}