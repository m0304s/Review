package ssafy.i13e206.feedback.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ssafy.i13e206.feedback.dto.PtFeedbackResponseDto;
import ssafy.i13e206.feedback.dto.PtQuestionFeedbackDto;
import ssafy.i13e206.feedback.service.FeedbackService;
import ssafy.i13e206.global.dto.ApiResponse;

@RestController
@RequestMapping("/api/feedback")
@RequiredArgsConstructor
public class FeedbackController {

    private final FeedbackService feedbackService;

//    @GetMapping("/pt/{interviewUuid}")
//    public ResponseEntity<ApiResponse<PtFeedbackResponseDto>> getPtInterviewFeedback(@PathVariable String interviewUuid) {
//        try {
//            PtFeedbackResponseDto ptFeedbackResponse = feedbackService.getPtInterviewFeedback(interviewUuid);
//            return ResponseEntity.ok(ApiResponse.success("PT 면접 피드백 조회에 성공했습니다.", ptFeedbackResponse));
//
//        } catch (IllegalArgumentException e) {
//            return ResponseEntity.status(HttpStatus.NOT_FOUND)
//                    .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), e.getMessage()));
//
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "서버 내부 오류가 발생했습니다."));
//        }
//    }

    @GetMapping("/pt/{interviewUuid}/{questionUuid}")
    public ResponseEntity<ApiResponse<PtQuestionFeedbackDto>> getPtInterviewFeedbackForQuestion(@PathVariable String interviewUuid, @PathVariable String questionUuid) {
        try {
            PtQuestionFeedbackDto questionFeedback = feedbackService.getSingleQuestionFeedback(questionUuid);
            return ResponseEntity.ok(ApiResponse.success("질문 및 꼬리질문 피드백 조회에 성공했습니다.", questionFeedback));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(HttpStatus.NOT_FOUND.value(), e.getMessage()));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR.value(), "서버 내부 오류가 발생했습니다."));
        }
    }
}