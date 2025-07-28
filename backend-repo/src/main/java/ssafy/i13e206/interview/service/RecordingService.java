package ssafy.i13e206.interview.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import ssafy.i13e206.interview.dto.RecordingResponse;

import java.util.Map;

@Service
public class RecordingService {

    private final RestTemplate restTemplate;
    private final String OPENVIDU_URL;
    private final String OPENVIDU_SECRET;

    public RecordingService(
            RestTemplate restTemplate,
            @Value("${openvidu.url}") String openviduUrl,
            @Value("${openvidu.secret}") String openviduSecret
    ) {
        this.restTemplate = restTemplate;
        this.OPENVIDU_URL = openviduUrl;
        this.OPENVIDU_SECRET = openviduSecret;
    }

    /**
     * OpenVidu 서버에 녹화 시작을 요청합니다.
     */
    public RecordingResponse startRecording(String sessionId) {
        String apiUrl = OPENVIDU_URL + "openvidu/api/recordings/start";

        HttpHeaders headers = createHeaders();
        Map<String, Object> body = Map.of(
                "session", sessionId,
                "outputMode", "COMPOSED",
                "hasAudio", true,
                "hasVideo", true
        );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<RecordingResponse> response = restTemplate.postForEntity(apiUrl, entity, RecordingResponse.class);
            return response.getBody();
        } catch (Exception e) {
            throw new RuntimeException("녹화 시작에 실패했습니다: " + e.getMessage());
        }
    }

    /**
     * OpenVidu 서버에 녹화 중지를 요청합니다.
     */
    public RecordingResponse stopRecording(String recordingId) {
        String apiUrl = OPENVIDU_URL + "openvidu/api/recordings/stop/" + recordingId;

        HttpHeaders headers = createHeaders();
        HttpEntity<String> entity = new HttpEntity<>(headers);

        try {
            ResponseEntity<RecordingResponse> response = restTemplate.postForEntity(apiUrl, entity, RecordingResponse.class);
            return response.getBody();
        } catch (Exception e) {
            throw new RuntimeException("녹화 중지에 실패했습니다: " + e.getMessage());
        }
    }

    /**
     * OpenVidu API 요청에 필요한 공통 헤더를 생성합니다.
     */
    private HttpHeaders createHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setBasicAuth("OPENVIDUAPP", OPENVIDU_SECRET);
        headers.setContentType(MediaType.APPLICATION_JSON);
        return headers;
    }
}