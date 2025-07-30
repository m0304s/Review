//package ssafy.i13e206.openvidu.controller;
//
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.PostMapping;
//import org.springframework.web.bind.annotation.RequestBody;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//import ssafy.i13e206.openvidu.dto.RecordingResponse;
//import ssafy.i13e206.openvidu.dto.StartRecordingRequest;
//import ssafy.i13e206.openvidu.dto.StopRecordingRequest;
//import ssafy.i13e206.openvidu.service.RecordingService;
//
//@RestController
//@RequiredArgsConstructor
//@RequestMapping("/api/recordings")
//public class RecordingController {
//    private final RecordingService recordingService;
//
//    /**
//     * 특정 세션의 녹화를 시작합니다.
//     */
//    @PostMapping("/start")
//    public ResponseEntity<RecordingResponse> startRecording(@RequestBody StartRecordingRequest request) {
//        System.out.println("request = " + request.toString());
//        RecordingResponse response = recordingService.startRecording(request.getSessionId());
//        System.out.println(request.getSessionId() + " 세션의 녹화를 시작합니다. Recording ID: " + response.getId());
//        return ResponseEntity.ok(response);
//    }
//
//    /**
//     * 특정 녹화를 중지합니다.
//     */
//    @PostMapping("/stop")
//    public ResponseEntity<RecordingResponse> stopRecording(@RequestBody StopRecordingRequest request) {
//        RecordingResponse response = recordingService.stopRecording(request.getRecordingId());
//        System.out.println(request.getRecordingId() + " 녹화를 중지합니다.");
//        return ResponseEntity.ok(response);
//    }
//}