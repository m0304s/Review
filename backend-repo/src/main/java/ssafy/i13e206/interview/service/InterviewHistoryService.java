package ssafy.i13e206.interview.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import ssafy.i13e206.company.entity.Recruit;
import ssafy.i13e206.files.constant.FileType;
import ssafy.i13e206.files.entity.Resume;
import ssafy.i13e206.interview.dto.*;
import ssafy.i13e206.interview.entity.Interview;
import ssafy.i13e206.interview.entity.InterviewSet;
import ssafy.i13e206.interview.entity.PTAnswerAttempt;
import ssafy.i13e206.interview.entity.PTInterview;
import ssafy.i13e206.interview.repository.*;
import ssafy.i13e206.user.entity.User;
import ssafy.i13e206.user.repository.UserRepository;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class InterviewHistoryService {

    private final UserRepository userRepository;
    private final InterviewRepository interviewRepository;
    private final QuestionRepository questionRepository;
    private final AnswerAttemptRepository answerAttemptRepository;
    private final PTInterviewRepository ptInterviewRepository;
    private final PTAnswerAttemptRepository ptAnswerAttemptRepository;
    private final InterviewSetRepository interviewSetRepository;

    public InterviewHistoryResponseDto getInterviewHistory(String username) {
        User user = userRepository.findById(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        List<Interview> interviews = interviewRepository.findInterviewsWithDetailsByUser(user);

        List<InterviewHistorySummaryDto> interviewSummaries = interviews.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());

        int totalCount = interviewSummaries.size();

        YearMonth currentMonth = YearMonth.now();
        long thisMonthCount = interviewSummaries.stream()
                .filter(summary -> {
                    LocalDateTime createdAt = summary.getCreatedAt();
                    return createdAt != null && YearMonth.from(createdAt).equals(currentMonth);
                })
                .count();

        return InterviewHistoryResponseDto.builder()
                .totalCount(totalCount)
                .thisMonthCount((int) thisMonthCount)
                .interviews(interviewSummaries)
                .build();
    }

    /**
     * Interview 엔티티를 InterviewHistorySummaryDto로 변환하는 헬퍼 메소드
     */
    private InterviewHistorySummaryDto convertToDto(Interview interview) {
        InterviewSet interviewSet = interview.getInterviewSet();
        Recruit recruit = interviewSet.getRecruit();

        List<InterviewHistoryDocumentDto> files = new ArrayList<>();

        // Resume 추가
        Resume resume = interviewSet.getResume();
        files.add(InterviewHistoryDocumentDto.builder()
                .fileUuid(resume.getResumeUuid())
                .fileType(FileType.RESUME)
                .fileUrl(resume.getResumeUrl())
                .build());

        // Portfolio 추가 (null 체크)
        if (interviewSet.getPortfolio() != null) {
            files.add(InterviewHistoryDocumentDto.builder()
                    .fileUuid(interviewSet.getPortfolio().getPortfolioUuid())
                    .fileType(FileType.PORTFOLIO)
                    .fileUrl(interviewSet.getPortfolio().getPortfolioUrl())
                    .build());
        }

        // ScriptFile 추가 (null 체크)
        if (interviewSet.getScriptFile() != null) {
            files.add(InterviewHistoryDocumentDto.builder()
                    .fileUuid(interviewSet.getScriptFile().getScriptFileUuid())
                    .fileType(FileType.SCRIPT)
                    .fileUrl(interviewSet.getScriptFile().getScriptUrl())
                    .build());
        }

        return InterviewHistorySummaryDto.builder()
                .interviewUuid(interview.getInterviewUuid())
                .InterviewType(interview.getInterviewType())
                .createdAt(interview.getCreatedAt())
                .finishedAt(interview.getFinishedAt())
                .enterpriseName(recruit.getEnterprise().getEnterpriseName())
                .position(recruit.getPosition())
                .questionCount(interview.getQuestions() != null ? interview.getQuestions().size() : 0)
                .files(files)
                .build();
    }

    public PTInterviewDetailResponseDto getPTInterviewDetail(String username, String interviewUuid) {
        User user = userRepository.findById(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자 정보를 찾을 수 없습니다."));

//        Interview interview = interviewRepository.findByUserAndInterviewUuid(user, interviewUuid)
//                .orElseThrow(() -> new IllegalArgumentException("해당 면접 정보를 조회할 권한이 없습니다."));


        Interview interview = interviewRepository.findById(interviewUuid)
                .orElseThrow(() -> new IllegalArgumentException("해당 면접 정보를 조회할 권한이 없습니다."));

        PTInterview ptInterview = ptInterviewRepository.findByInterview(interview)
                .orElseThrow(() -> new IllegalArgumentException("해당 면접에 대한 PT 면접 상세 정보가 없습니다."));


        String time = calculateDuration(interview.getCreatedAt(), interview.getFinishedAt());

        List<RetryDto> ptRetries = ptAnswerAttemptRepository
                .findByPtInterviewOrderById_AttemptNumber(ptInterview)
                .stream()
                .map(a -> new RetryDto(
                        a.getVideoPath(),
                        "출제 의도",
                        "모범 답안",
                        "AI 피드백 예시입니다.",
                        "개선 제안 예시입니다.",
                        new ArrayList<>(),
                        "전사 내용 예시입니다.",
                        List.of(new SegmentDto(0f, 2.3f, "예시 문장입니다.", "기술/지식"))
                ))
                .collect(Collectors.toList());

        List<QuestionDto> questionDtos = questionRepository
                .findByInterview_InterviewUuidOrderByQuestionNumber(interviewUuid)
                .stream()
                .map(q -> {
                    List<RetryDto> retries = answerAttemptRepository
                            .findByQuestion_QuestionUuidOrderById_AttemptNumber(q.getQuestionUuid())
                            .stream()
                            .map(a -> new RetryDto(
                                    a.getVideoPath(),
                                    q.getPurpose(),
                                    q.getSuggestedAnswer(),
                                    "AI 피드백 예시입니다.",
                                    "개선 제안 예시입니다.",
                                    new ArrayList<>(),
                                    "전사 내용 예시입니다.",
                                    List.of(new SegmentDto(0f, 2.3f, "예시 문장입니다.", "기술/지식"))
                            ))
                            .collect(Collectors.toList());

                    return new QuestionDto(q.getQuestionNumber(), q.getQuestion(), retries);
                }).collect(Collectors.toList());

        return new PTInterviewDetailResponseDto(
                ptInterview.getTitle(),
                ptInterview.getSituation(),
                interview.getEnterpriseName(),
                interview.getPosition(),
                interview.getInterviewType(),
                interview.getCreatedAt(),
                time,
                questionDtos.size(),
                ptRetries,
                questionDtos
        );
    }

    public InterviewDetailResponseDto getDetailInterview(String uuid) {
        Interview interview = interviewRepository.findById(uuid)
                .orElseThrow(() -> new RuntimeException("면접 정보를 찾을 수 없습니다."));

        String time = calculateDuration(interview.getCreatedAt(), interview.getFinishedAt());

        List<QuestionDto> questionDtos = questionRepository
                .findByInterview_InterviewUuidOrderByQuestionNumber(uuid)
                .stream()
                .map(q -> {
                    List<RetryDto> retries = answerAttemptRepository
                            .findByQuestion_QuestionUuidOrderById_AttemptNumber(q.getQuestionUuid())
                            .stream()
                            .map(a -> new RetryDto(
                                    a.getVideoPath(),
                                    q.getPurpose(),
                                    q.getSuggestedAnswer(),
                                    "AI 피드백 예시입니다.",
                                    "개선 제안 예시입니다.",
                                    new ArrayList<>(),
                                    "전사 내용 예시입니다.",
                                    List.of(new SegmentDto(0f, 2.3f, "예시 문장입니다.", "기술/지식"))
                            ))
                            .collect(Collectors.toList());

                    return new QuestionDto(q.getQuestionNumber(), q.getQuestion(), retries);
                }).collect(Collectors.toList());

        return new InterviewDetailResponseDto(
                interview.getInterviewUuid(),
                interview.getEnterpriseName(),
                interview.getPosition(),
                interview.getInterviewType().name(),
                interview.getCreatedAt().toString(),
                time,
                questionDtos
        );
    }

    public void deleteInterview(String interviewUuid, String username) {
        Interview interview = interviewRepository.findById(interviewUuid)
                .orElseThrow(() -> new IllegalArgumentException("해당 면접 세션을 찾을 수 없습니다."));

        User user = userRepository.findById(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        if (!interview.getUser().getUserUuid().equals(user.getUserUuid())) {
            throw new SecurityException("해당 면접 이력을 삭제할 권한이 없습니다.");
        }

        InterviewSet interviewSet = interview.getInterviewSet();
        String interviewSetUuid = interviewSet.getInterviewSetsUuid();
        Recruit recruit = interviewSet.getRecruit();

        long interviewCount = interviewSetRepository.countByInterviewSetsUuidAndRecruit(interviewSetUuid, recruit);

        interviewRepository.delete(interview);

        if (interviewCount == 1) {
            interviewSetRepository.delete(interviewSet);
        }
    }

    private String calculateDuration(LocalDateTime start, LocalDateTime end) {
        Duration duration = Duration.between(start, end);
        long seconds = duration.getSeconds();
        return String.format("%02d:%02d:%02d", seconds / 3600, (seconds % 3600) / 60, seconds % 60);
    }
}
