package ssafy.i13e206.global.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendAnalysisResult(Object result) {
        log.info("분석 결과 전송: {}",result.toString());
        messagingTemplate.convertAndSendToUser(
                "userId","/queue/analysis-results",result);
    }

    public void sendTranscript(Object transcript) {
        log.info("전사 결과 전송: {}",transcript.toString());
        messagingTemplate.convertAndSendToUser(
                "userId","/queue/transcript-results",transcript);
    }
}
