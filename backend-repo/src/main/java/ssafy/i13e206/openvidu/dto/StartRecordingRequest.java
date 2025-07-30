package ssafy.i13e206.openvidu.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class StartRecordingRequest {
    private String sessionId;
}