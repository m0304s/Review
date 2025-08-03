package ssafy.i13e206.interview.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;
import ssafy.i13e206.global.dto.ApiResponse;
import ssafy.i13e206.interview.dto.InterviewCreateRequestDto;
import ssafy.i13e206.interview.dto.InterviewCreateResponseDto;
import ssafy.i13e206.interview.dto.InterviewQuestionResponseDto;
import ssafy.i13e206.interview.dto.RequestQuestionDto;
import ssafy.i13e206.interview.service.InterviewService;

@RestController
@RequestMapping("/api/interview")
@RequiredArgsConstructor
public class InterviewController {
    public final InterviewService interviewService;

    @PostMapping("/generateInterview")
    public ResponseEntity<ApiResponse<InterviewCreateResponseDto>> startInterview(@RequestBody InterviewCreateRequestDto requestDto,
                                                                                  @AuthenticationPrincipal UserDetails userDetails){
        InterviewCreateResponseDto responseDto = interviewService.createInterview(userDetails.getUsername(), requestDto);
        ApiResponse<InterviewCreateResponseDto> response = ApiResponse.success(
                "면접이 시작되었습니다.",
                responseDto
        );
        return ResponseEntity.ok(response);
    }

    @PostMapping("/generateQuestions")
    public ResponseEntity<?> generateQuestion(@RequestBody RequestQuestionDto requestQuestionDto, @AuthenticationPrincipal UserDetails userDetails){
        InterviewQuestionResponseDto resultDto = interviewService.generateQuestions(requestQuestionDto);

        ApiResponse<InterviewQuestionResponseDto> response = ApiResponse.success(
                "질문 생성이 완료되었습니다.",
                resultDto
        );
        return ResponseEntity.ok(response);
    }
}
