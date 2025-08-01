package ssafy.i13e206.interview.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ssafy.i13e206.global.dto.ApiResponse;
import ssafy.i13e206.interview.dto.InterviewDetailResponseDto;
import ssafy.i13e206.interview.dto.InterviewHistoryResponseDto;
import ssafy.i13e206.interview.dto.PTInterviewDetailResponseDto;
import ssafy.i13e206.interview.service.InterviewHistoryService;

import java.util.List;

@RestController
@RequestMapping("/api/interview/history")
@RequiredArgsConstructor
public class InterviewHistoryController {
    private final InterviewHistoryService interviewHistoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<InterviewHistoryResponseDto>> getInterviewHistory(@AuthenticationPrincipal UserDetails userDetails) {
        try {
            InterviewHistoryResponseDto interviewHistoryResponse = interviewHistoryService.getInterviewHistory(userDetails.getUsername());
            return ResponseEntity.ok(ApiResponse.success("면접 이력을 성공적으로 조회했습니다.", interviewHistoryResponse));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "접근 권한이 없습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "server error!"));
        }
    }
    
    @GetMapping("/pt/{interviewUuid}")
    public ResponseEntity<ApiResponse<InterviewHistoryResponseDto>> getInterviewHistory(@AuthenticationPrincipal UserDetails userDetails, @PathVariable String interviewUuid) {
        try {
            InterviewHistoryResponseDto interviewHistoryResponse = interviewHistoryService.getInterviewHistory(userDetails.getUsername());
            return ResponseEntity.ok(ApiResponse.success("면접 이력을 성공적으로 조회했습니다.", interviewHistoryResponse));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "접근 권한이 없습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "server error!"));
        }
    }

    @GetMapping("/pt/{interviewUuid}")
    public ResponseEntity<ApiResponse<PTInterviewDetailResponseDto>> getPTInterviewDetail(@AuthenticationPrincipal UserDetails userDetails, @PathVariable String interviewUuid) {
        try {
            PTInterviewDetailResponseDto ptInterviewDetail = interviewHistoryService.getPTInterviewDetail(interviewUuid);
            return ResponseEntity.ok(ApiResponse.success("면접 이력을 성공적으로 조회했습니다.", ptInterviewDetail));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "접근 권한이 없습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "server error!"));
        }
    }

    @GetMapping("/pt/{interviewUuid}")
    public ResponseEntity<ApiResponse<PTInterviewDetailResponseDto>> getPTInterviewDetail(@AuthenticationPrincipal UserDetails userDetails, @PathVariable String interviewUuid) {
        try {
            PTInterviewDetailResponseDto ptInterviewDetail = interviewHistoryService.getPTInterviewDetail(interviewUuid);
            return ResponseEntity.ok(ApiResponse.success("면접 이력을 성공적으로 조회했습니다.", ptInterviewDetail));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "접근 권한이 없습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "server error!"));
        }
    }

    @GetMapping("/pt/{interviewUuid}")
    public ResponseEntity<ApiResponse<PTInterviewDetailResponseDto>> getPTInterviewDetail(@AuthenticationPrincipal UserDetails userDetails, @PathVariable String interviewUuid) {
        try {
            PTInterviewDetailResponseDto ptInterviewDetail = interviewHistoryService.getPTInterviewDetail(interviewUuid);
            return ResponseEntity.ok(ApiResponse.success("면접 이력을 성공적으로 조회했습니다.", ptInterviewDetail));
        } catch (AccessDeniedException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error(403, "접근 권한이 없습니다."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "server error!"));
        }
    }

    @GetMapping("/competency/{interviewUuid}")
    public ResponseEntity<ApiResponse<InterviewDetailResponseDto>> getInterviewDetail(@PathVariable String interviewUuid) {
        InterviewDetailResponseDto result = interviewHistoryService.getDetailInterview(interviewUuid);
        return ResponseEntity.ok(ApiResponse.success("인터뷰 조회가 완료되었습니다.", result));
    }
}
