package ssafy.i13e206.interview.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.apache.http.HttpEntity;
import org.apache.http.client.methods.CloseableHttpResponse;
import org.apache.http.client.methods.HttpPost;
import org.apache.http.entity.StringEntity;
import org.apache.http.impl.client.CloseableHttpClient;
import org.apache.http.impl.client.HttpClients;
import org.apache.http.util.EntityUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.time.LocalDateTime; // 현재 시간 로깅을 위해 추가
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VideoAnalysisService {

    // application.yml에서 설정된 FastAPI URL 주입
    @Value("${fastapi.url}")
    private String fastapiUrl;

    private final ObjectMapper objectMapper; // JSON 직렬화를 위해 주입

    @Async // 이 메서드는 비동기적으로 실행됩니다.
    public void requestAnalysis(String recordingId, String sessionId, String videoFilePath) {
        System.out.println(String.format("[%s] Requesting FastAPI analysis for recording %s at %s",
                           LocalDateTime.now(), recordingId, videoFilePath));
        
        try {
            // FastAPI 요청 페이로드 (JSON)
            Map<String, String> payload = new HashMap<>();
            payload.put("video_path", videoFilePath);
            String jsonPayload = objectMapper.writeValueAsString(payload);

            // HTTP 클라이언트 생성 및 요청 설정
            try (CloseableHttpClient httpClient = HttpClients.createDefault()) {
                HttpPost httpPost = new HttpPost(fastapiUrl + "/analyze/video_expressions_by_path"); // FastAPI 엔드포인트
                httpPost.setHeader("Content-Type", "application/json");
                httpPost.setEntity(new StringEntity(jsonPayload, "UTF-8"));

                // FastAPI 호출 및 응답 처리
                try (CloseableHttpResponse response = httpClient.execute(httpPost)) {
                    HttpEntity entity = response.getEntity();
                    String fastapiResponse = EntityUtils.toString(entity, "UTF-8");

                    if (response.getStatusLine().getStatusCode() == 200) {
                        System.out.println(String.format("[%s] FastAPI analysis successful for %s: %s",
                                           LocalDateTime.now(), recordingId, fastapiResponse));
                        // TODO: 받은 분석 결과를 데이터베이스에 저장하거나,
                        //  WebSocket 등을 통해 클라이언트에 전달하는 로직 구현
                        //  예: analysisRepository.save(new AnalysisResult(recordingId, sessionId, fastapiResponse));
                    } else {
                        System.err.println(String.format("[%s] FastAPI error response for %s (Status: %d): %s",
                                           LocalDateTime.now(), recordingId, response.getStatusLine().getStatusCode(), fastapiResponse));
                        // TODO: 오류 로깅, 재시도 큐에 추가 등의 처리 로직 구현
                    }
                    if (entity != null) {
                        EntityUtils.consume(entity); // 응답 엔티티 스트림을 반드시 닫음
                    }
                }
            }
        } catch (IOException e) {
            System.err.println(String.format("[%s] IO Error during FastAPI video analysis request for %s: %s",
                               LocalDateTime.now(), recordingId, e.getMessage()));
            e.printStackTrace();
        } catch (Exception e) {
            System.err.println(String.format("[%s] Unexpected Error during FastAPI video analysis request for %s: %s",
                               LocalDateTime.now(), recordingId, e.getMessage()));
            e.printStackTrace();
        }
    }
}