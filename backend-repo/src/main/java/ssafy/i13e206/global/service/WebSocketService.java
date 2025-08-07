package ssafy.i13e206.global.service;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendAnalysisResult(Object result) {
        messagingTemplate.convertAndSend("/topic/analysis-result", result);
    }

    public void sendTranscript(Object transcript) {
        messagingTemplate.convertAndSend("/topic/transcript", transcript);
    }
}